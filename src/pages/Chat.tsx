import { useState, useRef, useEffect, useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { Navigate } from 'react-router-dom'
import { PhoneIcon, EnvelopeIcon, XCircleIcon } from '@heroicons/react/24/outline'
import { supabase, setSupabaseAuthToken } from '../lib/supabaseClient'
import { useProject } from '../contexts/ProjectContext'
import { toast } from 'react-hot-toast'
import { API_BASE_URL, toastStyles } from '../utils/constants'
import { mapStatusToLifecycleStage, getStageIndex } from '../utils/projectStatus'
import { formatMessageTime, formatDateSeparator, isSameDay } from '../utils/dateUtils'

interface Message {
  id: string
  text: string
  sender: string
  senderName: string
  senderAvatar?: string
  timestamp: Date
}

interface ApiMessage {
  id: number
  created_at: string
  updated_at: string | null
  message: string
  project_id: number
  sender_id: string
  recipient_id: string
}


export default function Chat() {
  const { selectedProject } = useProject()
  
  // Check if project is in queued status - redirect to overview if queued
  const lifecycleStage = selectedProject ? mapStatusToLifecycleStage(selectedProject.status) : null
  const stageIndex = lifecycleStage ? getStageIndex(lifecycleStage) : -1
  const isQueued = lifecycleStage && stageIndex === 0
  
  if (isQueued) {
    return <Navigate to="/overview" replace />
  }

  const { user, getAccessTokenSilently } = useAuth0()
  const [messages, setMessages] = useState<Message[]>([])
  const [messageInput, setMessageInput] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [engineerRecipientId, setEngineerRecipientId] = useState<string | null>(null)

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const reconnectAttemptsRef = useRef(0)
  const lastMarkedMessageIdRef = useRef<number | null>(null)
  const apiMessagesRef = useRef<ApiMessage[]>([])
  const isInitialLoadRef = useRef(true)
  const isUserScrollingRef = useRef(false)
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const isNearBottom = (): boolean => {
    if (!messagesContainerRef.current) return true
    const container = messagesContainerRef.current
    const threshold = 100 // pixels from bottom
    return container.scrollHeight - container.scrollTop - container.clientHeight < threshold
  }

  const scrollToBottom = (instant = false) => {
    if (isUserScrollingRef.current && !instant) return
    messagesEndRef.current?.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' })
  }

  // Set Auth0 token on Supabase client for RLS policies
  useEffect(() => {
    if (!user?.sub) return

    const setToken = async () => {
      try {
        const accessToken = await getAccessTokenSilently({
          authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE,
            scope: 'openid profile email',
          },
        })
        await setSupabaseAuthToken(accessToken)
      } catch (error) {
        console.error('Error setting Supabase auth token:', error)
      }
    }

    setToken()
  }, [user?.sub, getAccessTokenSilently])

  // Fetch engineer's auth_zero_user_id from the project's assigned engineer
  useEffect(() => {
    if (!selectedProject?.id || !user?.sub) {
      setEngineerRecipientId(null)
      return
    }

    const fetchEngineerRecipientId = async () => {
      try {
        const accessToken = await getAccessTokenSilently({
          authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE,
            scope: 'openid profile email',
          },
        })

        // Fetch project details to get assignee_id
        const projectResponse = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        })

        if (!projectResponse.ok) {
          throw new Error('Failed to fetch project details')
        }

        const projectData = await projectResponse.json()
        // API response structure is {success: true, project: {...}}
        const project = (projectData as any).project || projectData
        const assigneeId = project.assignee_id || project.assigned_to_id || project.assigned_engineer_id

        if (!assigneeId) {
          console.warn('Project has no assignee_id. Project data:', project)
          setEngineerRecipientId(null)
          return
        }

        // Ensure Auth0 token is set on Supabase client for RLS policies
        await setSupabaseAuthToken(accessToken)

        // Query Supabase User table to get auth_zero_user_id from assignee_id (User.id)
        const { data: userData, error: userError } = await supabase
          .from('User')
          .select('auth_zero_user_id')
          .eq('id', assigneeId)
          .maybeSingle() // Use maybeSingle() to handle RLS gracefully - returns null if no rows instead of error

        if (userError) {
          console.error('Error fetching engineer user from Supabase:', userError)
          setEngineerRecipientId(null)
          return
        }

        if (userData?.auth_zero_user_id) {
          setEngineerRecipientId(userData.auth_zero_user_id)
        } else {
          console.warn('Engineer user not found or has no auth_zero_user_id. User data:', userData)
          setEngineerRecipientId(null)
        }
      } catch (error) {
        console.error('Error fetching engineer recipient ID:', error)
        setEngineerRecipientId(null)
      }
    }

    fetchEngineerRecipientId()
  }, [selectedProject?.id, user?.sub, getAccessTokenSilently])

  const formatMessage = useCallback((apiMessage: ApiMessage, currentUserId: string | undefined): Message => {
    const isFromClient = apiMessage.sender_id === currentUserId
    const engineer = selectedProject?.assigned_engineer
    
    return {
      id: apiMessage.id.toString(),
      text: apiMessage.message,
      sender: isFromClient ? 'current' : 'engineer',
      senderName: isFromClient ? (user?.name || 'You') : (engineer?.name || 'Engineer'),
      senderAvatar: isFromClient ? undefined : (engineer?.picture || undefined),
      timestamp: new Date(apiMessage.created_at),
    }
  }, [user?.name, selectedProject?.assigned_engineer])

  const markMessageAsRead = useCallback(async (messageId: number) => {
    if (!selectedProject?.id || !user?.sub || messageId === lastMarkedMessageIdRef.current) return

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/messages/mark-read`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          project_id: selectedProject.id,
          message_id: messageId,
        }),
      })

      if (response.ok) {
        lastMarkedMessageIdRef.current = messageId
      } else {
        const errorData = await response.json()
        console.error('Failed to mark message as read:', errorData.detail || response.statusText)
      }
    } catch (err) {
      console.error('Error marking message as read:', err)
    }
  }, [selectedProject?.id, user?.sub, getAccessTokenSilently])

  const loadMessages = useCallback(async () => {
    if (!selectedProject?.id || !user?.sub) {
      setIsLoading(false)
      return
    }

    const wasInitialLoad = isInitialLoadRef.current
    if (wasInitialLoad) {
      lastMarkedMessageIdRef.current = null
    }

    try {
      const { data, error } = await supabase
        .from('Message')
        .select('*')
        .eq('project_id', selectedProject.id)
        .or(`sender_id.eq.${user.sub},recipient_id.eq.${user.sub}`)
        .order('created_at', { ascending: true })

      if (error) throw error

      apiMessagesRef.current = data || []
      const formattedMessages: Message[] = (data || []).map((msg: ApiMessage) => formatMessage(msg, user.sub))
      setMessages(formattedMessages)
    } catch (err) {
      console.error('Error loading messages:', err)
    } finally {
      setIsLoading(false)
    }
  }, [selectedProject?.id, user?.sub, formatMessage])

  // Scroll to bottom on initial load or when new messages arrive (only if user is already at bottom)
  useEffect(() => {
    if (messages.length > 0 && !isLoading) {
      if (isInitialLoadRef.current) {
        // Always scroll on initial load
        scrollToBottom(true)
        isInitialLoadRef.current = false
      } else if (isNearBottom() && !isUserScrollingRef.current) {
        // Only auto-scroll if user is already near bottom and not actively scrolling
        scrollToBottom(false)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, isLoading])

  // Track user scrolling
  useEffect(() => {
    const container = messagesContainerRef.current
    if (!container) return

    const handleScroll = () => {
      isUserScrollingRef.current = true
      
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
      
      // Reset scrolling flag after user stops scrolling for 1 second
      scrollTimeoutRef.current = setTimeout(() => {
        isUserScrollingRef.current = false
      }, 1000)
    }

    container.addEventListener('scroll', handleScroll)
    return () => {
      container.removeEventListener('scroll', handleScroll)
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [])

  // Mark messages as read when user views the last message
  useEffect(() => {
    if (!messagesEndRef.current || !messagesContainerRef.current || messages.length === 0 || !user?.sub) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          const latestRecipientMessage = apiMessagesRef.current
            .filter(msg => msg.recipient_id === user.sub)
            .sort((a, b) => b.id - a.id)[0]

          if (latestRecipientMessage?.id && latestRecipientMessage.id !== lastMarkedMessageIdRef.current) {
            markMessageAsRead(latestRecipientMessage.id)
          }
        }
      },
      {
        threshold: 0.5,
        root: messagesContainerRef.current,
      }
    )

    observer.observe(messagesEndRef.current)
    return () => observer.disconnect()
  }, [messages, markMessageAsRead, user?.sub])

  // Real-time subscription
  useEffect(() => {
    if (!selectedProject?.id || !user?.sub) return

    let isMounted = true
    const channelName = `messages:${selectedProject.id}:${user.sub}`
    
    const setupSubscription = () => {
      if (!isMounted) return

      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }

      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
        reconnectTimeoutRef.current = null
      }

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
            if (!isMounted) return
            const newMessage = payload.new as ApiMessage
            
            if (newMessage.sender_id !== user.sub && newMessage.recipient_id !== user.sub) {
              return
            }

            const formattedMessage = formatMessage(newMessage, user.sub)
            
            if (!apiMessagesRef.current.some(msg => msg.id === newMessage.id)) {
              apiMessagesRef.current = [...apiMessagesRef.current, newMessage]
            }
            
            setMessages((prev) => {
              if (prev.some((msg) => msg.id === formattedMessage.id)) return prev
              const newMessages = [...prev, formattedMessage]
              // Auto-scroll if user is near bottom when new message arrives
              setTimeout(() => {
                if (isNearBottom()) {
                  scrollToBottom(false)
                }
              }, 100)
              return newMessages
            })
          }
        )
        .subscribe((status) => {
          if (!isMounted) return
          
          if (status === 'SUBSCRIBED') {
            reconnectAttemptsRef.current = 0
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
            reconnectAttemptsRef.current += 1
            const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current - 1), 10000)
            
            reconnectTimeoutRef.current = setTimeout(() => {
              if (isMounted) {
                setupSubscription()
              }
            }, delay)
          }
        })

      channelRef.current = channel
    }

    setupSubscription()

    const refreshInterval = setInterval(() => {
      if (isMounted) {
        loadMessages()
      }
    }, 5000)

    return () => {
      isMounted = false
      clearInterval(refreshInterval)
      
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
        reconnectTimeoutRef.current = null
      }
      reconnectAttemptsRef.current = 0
    }
  }, [selectedProject?.id, user?.sub, formatMessage, loadMessages])

  // Load messages on mount and project change
  useEffect(() => {
    loadMessages()
  }, [loadMessages])

  // Reset initial load flag when project changes
  useEffect(() => {
    isInitialLoadRef.current = true
  }, [selectedProject?.id])

  // Refresh on visibility/online changes
  useEffect(() => {
    if (!selectedProject?.id || !user?.sub) return

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadMessages()
      }
    }

    const handleOnline = () => {
      loadMessages()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('online', handleOnline)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('online', handleOnline)
    }
  }, [selectedProject?.id, user?.sub, loadMessages])

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedProject?.id || !user?.sub) return

    if (!engineerRecipientId) {
      toast.error('Engineer recipient ID not available. Please ensure the project has an assigned engineer.', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      return
    }

    const messageText = messageInput.trim()
    setMessageInput('')

    const tempId = `temp-${Date.now()}`
    const optimisticMessage: Message = {
      id: tempId,
      text: messageText,
      sender: 'current',
      senderName: user?.name || 'You',
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, optimisticMessage])

    try {
      const { data, error } = await supabase
        .from('Message')
        .insert({
          message: messageText,
          project_id: selectedProject.id,
          sender_id: user.sub,
          recipient_id: engineerRecipientId,
        })
        .select()
        .single()

      if (error) {
        // Handle foreign key constraint error specifically
        if (error.code === '23503') {
          console.error('Foreign key constraint error - Engineer user ID not found:', {
            code: error.code,
            message: error.message,
            details: error.details,
            recipientId: engineerRecipientId,
          })
          toast.error(
            `Failed to send message: Engineer user ID not found in database. Please ensure the project has an assigned engineer.`,
            {
              duration: 8000,
              position: 'top-right',
              style: toastStyles,
              icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
            }
          )
          setMessages((prev) => prev.filter((msg) => msg.id !== tempId))
          setMessageInput(messageText)
          return
        }
        throw error
      }

      if (data) {
        const realMessage = formatMessage(data as ApiMessage, user.sub)
        setMessages((prev) => {
          const filtered = prev.filter((msg) => msg.id !== tempId)
          if (filtered.some((msg) => msg.id === realMessage.id)) return filtered
          const newMessages = [...filtered, realMessage]
          // Always scroll when user sends a message
          setTimeout(() => scrollToBottom(false), 100)
          return newMessages
        })
      }

      inputRef.current?.focus()
    } catch (err) {
      console.error('Error sending message:', err)
      toast.error('Failed to send message', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      setMessages((prev) => prev.filter((msg) => msg.id !== tempId))
      setMessageInput(messageText)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="flex fixed top-14 left-0 md:left-56 right-0 bottom-0 m-0 md:m-6 rounded-lg border border-gray-200 bg-white shadow-sm z-10 flex-col">
      <div className="p-3 md:p-4 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
        {!isQueued && selectedProject?.assigned_engineer && (
          <div className="flex items-center space-x-3">
            {selectedProject.assigned_engineer.picture ? (
              <img
                src={selectedProject.assigned_engineer.picture}
                alt={selectedProject.assigned_engineer.name || 'Engineer'}
                className="h-10 w-10 rounded-full"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-semibold">
                {(selectedProject.assigned_engineer.name || 'E').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{selectedProject.assigned_engineer.name || 'Engineer'}</h2>
              <p className="text-sm text-gray-500">Lively Engineer</p>
            </div>
          </div>
        )}
        <div className="flex items-center space-x-2">
          <a
            href="mailto:support@lively.com"
            className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition-colors"
            title="Send Email"
          >
            <EnvelopeIcon className="h-5 w-5" />
          </a>
          <a
            href="https://calendly.com/rahulmatta01/15min"
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition-colors"
            title="Schedule Call"
          >
            <PhoneIcon className="h-5 w-5" />
          </a>
        </div>
      </div>

      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-3 md:p-4 bg-gray-50">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message, index) => {
            const isCurrentUser = message.sender === 'current'
            const isSystem = message.sender === 'system'
            const showAvatar = index === 0 || messages[index - 1].sender !== message.sender
            const showDateSeparator = index === 0 || !isSameDay(message.timestamp, messages[index - 1].timestamp)

            if (isSystem) {
              return (
                <div key={message.id}>
                  {showDateSeparator && (
                    <div className="flex items-center justify-center my-4">
                      <div className="flex items-center space-x-2 w-full max-w-md">
                        <div className="h-px bg-gray-300 flex-1"></div>
                        <span className="text-xs font-medium text-gray-500 px-2 flex-shrink-0">
                          {formatDateSeparator(message.timestamp)}
                        </span>
                        <div className="h-px bg-gray-300 flex-1"></div>
                      </div>
                    </div>
                  )}
                  <div className="flex justify-center my-2">
                    <div className="max-w-md">
                      <div className="rounded-lg px-4 py-2 bg-blue-50 border border-blue-200">
                        <p className="text-sm text-blue-900 whitespace-pre-wrap break-words text-center">{message.text}</p>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 text-center">
                        {formatMessageTime(message.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              )
            }

            return (
              <div key={message.id}>
                {showDateSeparator && (
                  <div className="flex items-center justify-center my-4">
                    <div className="flex items-center space-x-2 w-full max-w-md">
                      <div className="h-px bg-gray-300 flex-1"></div>
                      <span className="text-xs font-medium text-gray-500 px-2 flex-shrink-0">
                        {formatDateSeparator(message.timestamp)}
                      </span>
                      <div className="h-px bg-gray-300 flex-1"></div>
                    </div>
                  </div>
                )}
                <div
                  className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} ${
                    showAvatar ? 'mt-3' : 'mt-0.5'
                  }`}
                >
                  {!isCurrentUser && showAvatar && (
                    message.senderAvatar ? (
                      <img
                        src={message.senderAvatar}
                        alt={message.senderName}
                        className="h-8 w-8 rounded-full mr-2 flex-shrink-0"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-primary-400 flex items-center justify-center text-white text-xs font-semibold mr-2 flex-shrink-0">
                        {message.senderName.charAt(0)}
                      </div>
                    )
                  )}
                  {!isCurrentUser && !showAvatar && <div className="w-8 mr-2 flex-shrink-0" />}
                  <div className={`max-w-md ${isCurrentUser ? 'order-2' : ''}`}>
                    {showAvatar && !isCurrentUser && (
                      <p className="text-xs text-gray-500 mb-1 px-2">{message.senderName}</p>
                    )}
                    <div
                      className={`rounded-lg px-4 py-2 ${
                        isCurrentUser
                          ? 'bg-primary-500 text-white'
                          : 'bg-white text-gray-900 border border-gray-200'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap break-words">{message.text}</p>
                    </div>
                    <p className={`text-xs text-gray-400 mt-1 px-2 ${isCurrentUser ? 'text-right' : ''}`}>
                      {formatMessageTime(message.timestamp)}
                    </p>
                  </div>
                  {isCurrentUser && <div className="w-10" />}
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 md:p-4 border-t border-gray-200 bg-white flex-shrink-0">
        <div className="flex items-stretch space-x-3">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              rows={1}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              style={{ minHeight: '40px', maxHeight: '120px' }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement
                target.style.height = 'auto'
                target.style.height = `${Math.min(target.scrollHeight, 120)}px`
              }}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!messageInput.trim() || !selectedProject?.id || !user?.sub}
            className="px-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0 font-medium text-sm min-h-[44px]"
            type="button"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
