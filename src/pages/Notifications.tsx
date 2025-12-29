import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import { BellIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'
import { useProject } from '../contexts/ProjectContext'
import { API_BASE_URL, toastStyles, classNames } from '../utils/constants'

interface ApiNotification {
  id: number
  message: string
  project_id: number
  marked_read: string | null
  created_at: string
  updated_at: string
  route: string | null
}

interface ApiNotificationsResponse {
  success: boolean
  count: number
  notifications: ApiNotification[]
  detail?: string
}

interface MarkReadResponse {
  success: boolean
  message: string
  notifications: ApiNotification[]
}

interface Notification {
  id: string
  type: string
  message: string
  time: string
  read: boolean
  created_at: string // Store original timestamp for sorting
  route: string | null
}

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export default function Notifications() {
  const navigate = useNavigate()
  const { getAccessTokenSilently } = useAuth0()
  const { selectedProject } = useProject()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchNotifications = useCallback(async () => {
    if (!selectedProject) {
      setNotifications([])
      setIsLoading(false)
      return
    }

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/notifications?limit=50`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      const data: ApiNotificationsResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || `Failed to fetch notifications: ${response.statusText}`)
      }

      const formatNotification = (notification: ApiNotification): Notification => ({
        id: notification.id.toString(),
        type: 'task', // Default type
        message: notification.message,
        time: formatTimeAgo(new Date(notification.created_at)),
        read: notification.marked_read !== null,
        created_at: notification.created_at,
        route: notification.route || null,
      })

      const formattedNotifications: Notification[] = data.notifications.map(formatNotification)

      setNotifications(formattedNotifications)
    } catch (err) {
      console.error('Error fetching notifications:', err)
      setNotifications([])
    } finally {
      setIsLoading(false)
    }
  }, [selectedProject, getAccessTokenSilently])

  const markAsRead = useCallback(async (notificationIds: number[]) => {
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/notifications/mark-read`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          notification_ids: notificationIds,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || `Failed to mark notifications as read: ${response.statusText}`)
      }

      // Get the updated notifications from the response
      const markReadData: MarkReadResponse = await response.json()
      
      // Update UI with the notifications from the mark-read response
      if (markReadData.notifications && markReadData.notifications.length > 0) {
        setNotifications(prevNotifications => {
          const updatedMap = new Map(
            markReadData.notifications.map(n => [
              n.id.toString(),
              {
                id: n.id.toString(),
                type: 'task', // Default type
                message: n.message,
                time: formatTimeAgo(new Date(n.created_at)),
                read: n.marked_read !== null,
                created_at: n.created_at,
                route: n.route || null,
              }
            ])
          )
          
          // Merge with existing notifications, updating the ones that were marked as read
          return prevNotifications.map(n => {
            const updated = updatedMap.get(n.id)
            return updated || n
          })
        })
      } else {
        // Fallback: refresh from server if response doesn't include notifications
        await fetchNotifications()
      }

      // Dispatch event to notify MainLayout to refetch notifications
      window.dispatchEvent(new CustomEvent('notifications-updated'))
    } catch (err) {
      console.error('Error marking notifications as read:', err)
      toast.error('Failed to mark notifications as read', {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
    }
  }, [getAccessTokenSilently, fetchNotifications])

  // Fetch notifications on mount and when project changes
  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  // Sort notifications in reverse chronological order (newest first)
  const sortedNotifications = [...notifications].sort((a, b) => {
    // Sort by created_at timestamp in descending order (newest first)
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  const unreadCount = notifications.filter(n => !n.read).length

  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read (even if already read, to ensure it's marked)
    if (!notification.read) {
      await markAsRead([parseInt(notification.id)])
    }
    
    // Navigate to the route from API if available
    // Route can be a full URL or a relative route like "/tasks"
    if (notification.route) {
      if (notification.route.startsWith('http://') || notification.route.startsWith('https://')) {
        // Full URL - open in new tab
        window.open(notification.route, '_blank', 'noopener,noreferrer')
      } else {
        // Relative route - use React Router navigation
        navigate(notification.route)
      }
    }
  }

  const handleMarkAllAsRead = async () => {
    const unreadIds = notifications.filter(n => !n.read).map(n => parseInt(n.id))
    if (unreadIds.length > 0) {
      await markAsRead(unreadIds)
      
      toast.success('All notifications marked as read', {
        duration: 3000,
        position: 'top-right',
        style: toastStyles,
        icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
      })
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Notifications</h1>
          <p className="mt-1 text-sm text-gray-500 hidden md:block">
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
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-gray-400 border-r-transparent"></div>
            <p className="mt-4 text-sm font-medium text-gray-500">Loading notifications...</p>
          </div>
        ) : sortedNotifications.length === 0 ? (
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

