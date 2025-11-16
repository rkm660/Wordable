import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BellIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

interface Notification {
  id: string
  type: string
  message: string
  time: string
  read: boolean
}

// Mock notifications - in a real app, this would come from an API or context
const mockNotifications: Notification[] = [
  { id: '1', type: 'chat', message: 'New message in project chat', time: '2m ago', read: false },
  { id: '2', type: 'commit', message: 'New commit to Project Alpha', time: '15m ago', read: false },
  { id: '3', type: 'issue', message: 'Issue #42 needs attention', time: '1h ago', read: true },
  { id: '4', type: 'release', message: 'New release v1.2.0 is live', time: '2h ago', read: false },
  { id: '5', type: 'task', message: 'Task "Design review" completed', time: '3h ago', read: true },
  { id: '6', type: 'task', message: 'Task "API integration" assigned to you', time: '4h ago', read: false },
  { id: '7', type: 'release', message: 'Preview deployment completed', time: '5h ago', read: true },
  { id: '8', type: 'chat', message: 'Sarah M. mentioned you in a message', time: '6h ago', read: false },
  { id: '9', type: 'issue', message: 'Issue #38 has been resolved', time: '7h ago', read: true },
  { id: '10', type: 'task', message: 'Task "Database migration" in progress', time: '8h ago', read: true },
  { id: '11', type: 'release', message: 'New release v1.1.9 is live', time: '1d ago', read: true },
  { id: '12', type: 'chat', message: 'New message in project chat', time: '1d ago', read: true },
  { id: '13', type: 'commit', message: 'New commit to Project Beta', time: '1d ago', read: true },
  { id: '14', type: 'task', message: 'Task "UI updates" completed', time: '2d ago', read: true },
  { id: '15', type: 'issue', message: 'Issue #35 needs review', time: '2d ago', read: true },
  { id: '16', type: 'release', message: 'New release v1.1.8 is live', time: '3d ago', read: true },
  { id: '17', type: 'task', message: 'Task "Bug fixes" completed', time: '3d ago', read: true },
  { id: '18', type: 'chat', message: 'New message in project chat', time: '4d ago', read: true },
  { id: '19', type: 'commit', message: 'New commit to Project Gamma', time: '4d ago', read: true },
  { id: '20', type: 'issue', message: 'Issue #30 has been resolved', time: '5d ago', read: true },
]

function getNotificationRoute(type: string): string {
  const routeMap: Record<string, string> = {
    'chat': '/chat',
    'commit': '/overview',
    'issue': '/tasks',
    'release': '/releases',
    'task': '/tasks',
    'monitoring': '/monitoring',
    'billing': '/billing',
  }
  return routeMap[type] || '/overview'
}

export default function Notifications() {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)

  // Sort notifications in reverse chronological order (newest first)
  const sortedNotifications = [...notifications].sort((a, b) => {
    // Simple time-based sorting - in a real app, you'd parse the time strings properly
    const timeOrder: Record<string, number> = {
      'just now': 0,
      '1m ago': 1,
      '2m ago': 2,
      '15m ago': 15,
      '1h ago': 60,
      '2h ago': 120,
      '3h ago': 180,
      '4h ago': 240,
      '5h ago': 300,
      '6h ago': 360,
      '7h ago': 420,
      '8h ago': 480,
      '1d ago': 1440,
      '2d ago': 2880,
      '3d ago': 4320,
      '4d ago': 5760,
      '5d ago': 7200,
    }
    return (timeOrder[a.time] || 9999) - (timeOrder[b.time] || 9999)
  })

  const unreadCount = notifications.filter(n => !n.read).length

  const handleNotificationClick = (notification: Notification) => {
    // Mark as read
    setNotifications(notifications.map(n => 
      n.id === notification.id ? { ...n, read: true } : n
    ))
    
    // Navigate to the appropriate route
    const route = getNotificationRoute(notification.type)
    navigate(route)
  }

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })))
    toast.success('All notifications marked as read', {
      duration: 3000,
      position: 'top-right',
      style: {
        background: '#ffffff',
        color: '#111827',
        padding: '12px 16px',
        borderRadius: '6px',
        fontSize: '12px',
        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
      },
      icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
    })
  }

  function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(' ')
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Notifications</h1>
          <p className="mt-1 text-sm text-gray-500">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"
          >
            Mark all as read
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {sortedNotifications.length === 0 ? (
          <div className="p-12 text-center">
            <BellIcon className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-4 text-sm font-medium text-gray-500">No notifications</p>
            <p className="mt-1 text-xs text-gray-400">You're all caught up!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {sortedNotifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={classNames(
                  !notification.read ? 'bg-primary-50/30' : '',
                  'px-6 py-4 hover:bg-gray-50 transition-colors cursor-pointer'
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={classNames(
                    'flex-shrink-0 w-2 h-2 rounded-full mt-2',
                    !notification.read ? 'bg-primary-600' : 'bg-transparent'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className={classNames(
                      'text-sm',
                      !notification.read ? 'font-semibold text-gray-900' : 'text-gray-700'
                    )}>
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

