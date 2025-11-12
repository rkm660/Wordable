import { useState, useRef, useEffect } from 'react'
import {
  PaperAirplaneIcon,
  MagnifyingGlassIcon,
  EllipsisVerticalIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline'
import { useAuth0 } from '@auth0/auth0-react'

interface Message {
  id: string
  text: string
  sender: string
  senderName: string
  senderAvatar?: string
  timestamp: Date
  isRead: boolean
}

interface Conversation {
  id: string
  name: string
  avatar?: string
  lastMessage: string
  lastMessageTime: Date
  unreadCount: number
  messages: Message[]
}

// Mock engineer data - replace with actual API call
const mockEngineer = {
  name: 'Rahul Matta',
  avatar: 'https://media.licdn.com/dms/image/v2/D5603AQFm27CkMvYUAA/profile-displayphoto-shrink_400_400/profile-displayphoto-shrink_400_400/0/1728008022814?e=1764201600&v=beta&t=aIa5VA5UHDHJ3EDyuSjwORDoeoDKjgpUcSMkCyJFbfU',
}

// Mock conversations data - only between user and engineer
const mockConversations: Conversation[] = [
  {
    id: '1',
    name: 'Rahul Matta',
    avatar: mockEngineer.avatar,
    lastMessage: 'Great work on the latest feature! I\'ll review it shortly.',
    lastMessageTime: new Date(Date.now() - 2 * 60 * 1000),
    unreadCount: 1,
    messages: [
      {
        id: '1',
        text: 'Hey! I just pushed the latest changes to the repo. Let me know what you think.',
        sender: 'current',
        senderName: 'You',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        isRead: true,
      },
      {
        id: '2',
        text: 'Thanks! I\'ll review them shortly and get back to you.',
        sender: 'engineer',
        senderName: 'Rahul Matta',
        senderAvatar: mockEngineer.avatar,
        timestamp: new Date(Date.now() - 25 * 60 * 1000),
        isRead: true,
      },
      {
        id: '3',
        text: 'Great work on the latest feature! I\'ll review it shortly.',
        sender: 'engineer',
        senderName: 'Rahul Matta',
        senderAvatar: mockEngineer.avatar,
        timestamp: new Date(Date.now() - 2 * 60 * 1000),
        isRead: false,
      },
    ],
  },
  {
    id: '2',
    name: 'Rahul Matta',
    avatar: mockEngineer.avatar,
    lastMessage: 'The new mockups look amazing!',
    lastMessageTime: new Date(Date.now() - 15 * 60 * 1000),
    unreadCount: 0,
    messages: [
      {
        id: '1',
        text: 'I\'ve updated the design mockups based on your feedback. Take a look when you have a chance.',
        sender: 'engineer',
        senderName: 'Rahul Matta',
        senderAvatar: mockEngineer.avatar,
        timestamp: new Date(Date.now() - 20 * 60 * 1000),
        isRead: true,
      },
      {
        id: '2',
        text: 'The new mockups look amazing! Thanks for the quick turnaround.',
        sender: 'current',
        senderName: 'You',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        isRead: true,
      },
    ],
  },
  {
    id: '3',
    name: 'Rahul Matta',
    avatar: mockEngineer.avatar,
    lastMessage: 'I think we should prioritize the authentication bug.',
    lastMessageTime: new Date(Date.now() - 45 * 60 * 1000),
    unreadCount: 0,
    messages: [
      {
        id: '1',
        text: 'I found a few bugs in the authentication flow. Should I create tickets for them?',
        sender: 'current',
        senderName: 'You',
        timestamp: new Date(Date.now() - 50 * 60 * 1000),
        isRead: true,
      },
      {
        id: '2',
        text: 'I think we should prioritize the authentication bug. Let\'s tackle that first.',
        sender: 'engineer',
        senderName: 'Rahul Matta',
        senderAvatar: mockEngineer.avatar,
        timestamp: new Date(Date.now() - 45 * 60 * 1000),
        isRead: true,
      },
    ],
  },
]

function formatTime(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString()
}

function formatMessageTime(date: Date): string {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

  if (messageDate.getTime() === today.getTime()) {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export default function Chat() {
  const { user } = useAuth0()
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations)
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(mockConversations[0])
  const [messageInput, setMessageInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [selectedConversation?.messages])

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversation) return

    const newMessage: Message = {
      id: Date.now().toString(),
      text: messageInput,
      sender: 'current',
      senderName: user?.name || 'You',
      timestamp: new Date(),
      isRead: false,
    }

    const updatedConversations = conversations.map((conv) => {
      if (conv.id === selectedConversation.id) {
        return {
          ...conv,
          messages: [...conv.messages, newMessage],
          lastMessage: messageInput,
          lastMessageTime: new Date(),
          unreadCount: 0,
        }
      }
      return conv
    })

    setConversations(updatedConversations)
    setSelectedConversation({
      ...selectedConversation,
      messages: [...selectedConversation.messages, newMessage],
      lastMessage: messageInput,
      lastMessageTime: new Date(),
      unreadCount: 0,
    })
    setMessageInput('')
    inputRef.current?.focus()
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const filteredConversations = conversations.filter((conv) =>
    conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="flex fixed top-14 left-0 md:left-56 right-0 bottom-0 m-6 rounded-lg border border-gray-200 bg-white shadow-sm z-10">
      {/* Sidebar - Conversations List */}
      <div className="w-80 border-r border-gray-200 flex flex-col">
        {/* Search Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length === 0 ? (
            <div className="p-4 text-center text-sm text-gray-500">
              No conversations found
            </div>
          ) : (
            filteredConversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => {
                  setSelectedConversation(conversation)
                  // Mark as read when selected
                  setConversations((prev) =>
                    prev.map((conv) =>
                      conv.id === conversation.id ? { ...conv, unreadCount: 0 } : conv
                    )
                  )
                }}
                className={`w-full p-4 text-left border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                  selectedConversation?.id === conversation.id ? 'bg-primary-50 border-l-4 border-l-primary-500' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {conversation.name}
                      </h3>
                      {conversation.unreadCount > 0 && (
                        <span className="ml-2 flex-shrink-0 bg-primary-500 text-white text-xs font-medium px-2 py-0.5 rounded-full">
                          {conversation.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 truncate">{conversation.lastMessage}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatTime(conversation.lastMessageTime)}</p>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-semibold">
                  {selectedConversation.name.charAt(0)}
                </div>
      <div>
                  <h2 className="text-lg font-semibold text-gray-900">{selectedConversation.name}</h2>
                  <p className="text-sm text-gray-500">
                    {selectedConversation.messages.length} messages
                  </p>
                </div>
              </div>
              <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                <EllipsisVerticalIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {selectedConversation.messages.map((message, index) => {
                const isCurrentUser = message.sender === 'current'
                const showAvatar = index === 0 || selectedConversation.messages[index - 1].sender !== message.sender

                return (
                  <div
                    key={message.id}
                    className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} ${
                      showAvatar ? 'mt-4' : 'mt-1'
                    }`}
                  >
                    {!isCurrentUser && showAvatar && (
                      <div className="h-8 w-8 rounded-full bg-primary-400 flex items-center justify-center text-white text-xs font-semibold mr-2 flex-shrink-0">
                        {message.senderName.charAt(0)}
                      </div>
                    )}
                    {!isCurrentUser && !showAvatar && <div className="w-10 mr-2" />}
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
                        <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                      </div>
                      <p className={`text-xs text-gray-400 mt-1 px-2 ${isCurrentUser ? 'text-right' : ''}`}>
                        {formatMessageTime(message.timestamp)}
                      </p>
                    </div>
                    {isCurrentUser && <div className="w-10" />}
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex items-end space-x-2">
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
                  disabled={!messageInput.trim()}
                  className="p-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <PaperAirplaneIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <ChatBubbleLeftRightIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">Select a conversation to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
