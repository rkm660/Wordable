import { useState, useRef, useEffect } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { CalendarIcon, EnvelopeIcon } from '@heroicons/react/24/outline'

interface Message {
  id: string
  text: string
  sender: string
  senderName: string
  senderAvatar?: string
  timestamp: Date
  isRead: boolean
}

// Mock engineer data - replace with actual API call
const mockEngineer = {
  name: 'Rahul Matta',
  avatar: 'https://media.licdn.com/dms/image/v2/D5603AQFm27CkMvYUAA/profile-displayphoto-shrink_400_400/profile-displayphoto-shrink_400_400/0/1728008022814?e=1764201600&v=beta&t=aIa5VA5UHDHJ3EDyuSjwORDoeoDKjgpUcSMkCyJFbfU',
}

// Mock messages - only between user and engineer
const mockMessages: Message[] = [
  {
    id: '1',
    text: 'Hey! I just pushed the latest changes to the repo. Let me know what you think.',
    sender: 'current',
    senderName: 'You',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    isRead: true,
  },
  {
    id: '2',
    text: 'Thanks! I\'ll review them shortly and get back to you.',
    sender: 'engineer',
    senderName: 'Rahul Matta',
    senderAvatar: mockEngineer.avatar,
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 5 * 60 * 1000), // 2 days ago, 5 min later
    isRead: true,
  },
  {
    id: '3',
    text: 'I\'ve completed the review. Everything looks good!',
    sender: 'engineer',
    senderName: 'Rahul Matta',
    senderAvatar: mockEngineer.avatar,
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
    isRead: true,
  },
  {
    id: '4',
    text: 'Great! What should we work on next?',
    sender: 'current',
    senderName: 'You',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 10 * 60 * 1000), // Yesterday, 10 min later
    isRead: true,
  },
  {
    id: '5',
    text: 'Great work on the latest feature! I\'ll review it shortly.',
    sender: 'engineer',
    senderName: 'Rahul Matta',
    senderAvatar: mockEngineer.avatar,
    timestamp: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago (today)
    isRead: false,
  },
]

function formatMessageTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

function formatDateSeparator(date: Date): string {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())

  if (messageDate.getTime() === today.getTime()) {
    return 'Today'
  }
  if (messageDate.getTime() === yesterday.getTime()) {
    return 'Yesterday'
  }
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  )
}

export default function Chat() {
  const { user } = useAuth0()
  const [messages, setMessages] = useState<Message[]>(mockMessages)
  const [messageInput, setMessageInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = () => {
    if (!messageInput.trim()) return

    const newMessage: Message = {
      id: Date.now().toString(),
      text: messageInput,
      sender: 'current',
      senderName: user?.name || 'You',
      timestamp: new Date(),
      isRead: false,
    }

    setMessages([...messages, newMessage])
    setMessageInput('')
    inputRef.current?.focus()
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="flex fixed top-14 left-0 md:left-56 right-0 bottom-0 m-6 rounded-lg border border-gray-200 bg-white shadow-sm z-10 flex-col">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center space-x-3">
          {mockEngineer.avatar ? (
            <img
              src={mockEngineer.avatar}
              alt={mockEngineer.name}
              className="h-10 w-10 rounded-full"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-semibold">
              {mockEngineer.name.charAt(0)}
            </div>
          )}
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{mockEngineer.name}</h2>
            <p className="text-sm text-gray-500">Lively Engineer</p>
          </div>
        </div>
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
            <CalendarIcon className="h-5 w-5" />
          </a>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.map((message, index) => {
          const isCurrentUser = message.sender === 'current'
          const isSystem = message.sender === 'system'
          const showAvatar = index === 0 || messages[index - 1].sender !== message.sender
          const showDateSeparator = index === 0 || !isSameDay(message.timestamp, messages[index - 1].timestamp)

          // System/notification messages are centered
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
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200 bg-white flex-shrink-0">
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
            disabled={!messageInput.trim()}
            className="px-4 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0 font-medium text-sm"
            type="button"
            style={{ height: '40px' }}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
