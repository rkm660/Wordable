import { createContext, useContext, useEffect, useRef, useState, ReactNode, useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useProject } from './ProjectContext'
import toast from 'react-hot-toast'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

interface ApiMessage {
  id: number
  created_at: string
  updated_at: string | null
  message: string
  project_id: number
  sender_id: string
  recipient_id: string
}

interface ChatContextType {
  unreadCount: number
  refreshUnreadCount: () => Promise<void>
}

const ChatContext = createContext<ChatContextType | undefined>(undefined)

export function ChatProvider({ children }: { children: ReactNode }) {
  const { user, getAccessTokenSilently } = useAuth0()
  const { selectedProject } = useProject()
  const location = useLocation()
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const reconnectAttemptsRef = useRef(0)
  const locationRef = useRef(location.pathname)
  const [unreadCount, setUnreadCount] = useState(0)
  const unreadMessageIdsRef = useRef<Set<number>>(new Set())
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Keep location ref up to date
  useEffect(() => {
    console.log('[ChatContext] Location changed:', location.pathname)
    locationRef.current = location.pathname
    console.log('[ChatContext] locationRef.current updated to:', locationRef.current, '(type:', typeof locationRef.current, ')')
  }, [location.pathname])

  // Fetch unread message count from API
  const fetchUnreadCount = useCallback(async () => {
    if (!selectedProject?.id || !user?.sub) {
      setUnreadCount(0)
      unreadMessageIdsRef.current.clear()
      return
    }

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/messages/unread`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('[ChatContext] Error fetching unread messages:', errorData.detail || response.statusText)
        return
      }

      const data = await response.json()
      
      if (data.success && data.messages) {
        // Update unread set with message IDs from API
        const messageIds = new Set(data.messages.map((msg: ApiMessage) => msg.id))
        unreadMessageIdsRef.current = messageIds
        setUnreadCount(data.count || messageIds.size)
      }
    } catch (err) {
      console.error('[ChatContext] Error fetching unread count:', err)
    }
  }, [selectedProject?.id, user?.sub, getAccessTokenSilently])

  // Listen for messages marked as read (from Chat page)
  useEffect(() => {
    const handleMessageRead = (event: CustomEvent<{ messageId: number }>) => {
      const { messageId } = event.detail
      if (unreadMessageIdsRef.current.has(messageId)) {
        unreadMessageIdsRef.current.delete(messageId)
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
    }

    window.addEventListener('message-marked-read', handleMessageRead as EventListener)
    return () => {
      window.removeEventListener('message-marked-read', handleMessageRead as EventListener)
    }
  }, [])

  // Clear unread count when user is on chat page
  useEffect(() => {
    if (location.pathname === '/chat') {
      // Clear all unread messages when user is on chat page
      unreadMessageIdsRef.current.clear()
      setUnreadCount(0)
    }
  }, [location.pathname])

  // Fetch unread count on mount and when project changes
  useEffect(() => {
    fetchUnreadCount()
    
    // Set up polling for unread messages (poll every 30 seconds)
    // Clear any existing interval
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current)
    }
    
    // Only poll if we have a project and user
    if (selectedProject?.id && user?.sub) {
      pollIntervalRef.current = setInterval(() => {
        fetchUnreadCount()
      }, 30000) // Poll every 30 seconds
    }
    
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current)
        pollIntervalRef.current = null
      }
    }
  }, [fetchUnreadCount, selectedProject?.id, user?.sub])

  // Real-time subscription for chat messages - works independently of Chat.tsx
  useEffect(() => {
    if (!selectedProject?.id || !user?.sub) {
      console.log('[ChatContext] ❌ Skipping subscription - missing project or user')
      return
    }

    let isMounted = true
    // Use a unique channel name to avoid conflicts with Chat.tsx
    const channelName = `chat-notifications:${selectedProject.id}:${user.sub}`
    
    console.log('[ChatContext] Setting up subscription with channel:', channelName)
    
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'Message',
          filter: `project_id=eq.${selectedProject.id}`,
        },
        (payload) => {
          console.log('[ChatContext] 🔥 CALLBACK FIRED!', payload)
          
          if (!isMounted) return
          if (!payload.new) return

          const newMessage = payload.new as ApiMessage
          
          // Only process if user is involved (sender or recipient)
          if (newMessage.sender_id !== user.sub && newMessage.recipient_id !== user.sub) {
            return
          }
          
          const currentPath = locationRef.current
          const isRecipient = newMessage.recipient_id === user.sub
          const isOnChatPage = currentPath === '/chat'
          
          console.log('[ChatContext] Message received:', {
            messageId: newMessage.id,
            isRecipient,
            isOnChatPage,
            currentPath
          })
          
          // If user is recipient, add to unread count
          if (isRecipient) {
            if (!unreadMessageIdsRef.current.has(newMessage.id)) {
              unreadMessageIdsRef.current.add(newMessage.id)
              setUnreadCount(prev => prev + 1)
            }
            
            // Only show notification if not on chat page
            if (!isOnChatPage) {
              console.log('🔔 [ChatContext] NEW CHAT MESSAGE RECEIVED!')
              toast('New chat message received', {
                duration: 3000,
                position: 'top-right',
                icon: '💬',
              })
            }
          }
        }
      )
      .subscribe((status) => {
        console.log('[ChatContext] Subscription status:', status)
        if (status === 'SUBSCRIBED') {
          console.log('[ChatContext] ✅ Successfully subscribed')
        }
      })

    channelRef.current = channel

    return () => {
      console.log('[ChatContext] Cleaning up subscription')
      isMounted = false
      
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [selectedProject?.id, user?.sub])

  return (
    <ChatContext.Provider value={{ unreadCount, refreshUnreadCount: fetchUnreadCount }}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const context = useContext(ChatContext)
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider')
  }
  return context
}

