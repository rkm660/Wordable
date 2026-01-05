import { Fragment, useState, useEffect, useRef, useCallback } from 'react'
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import { Menu, Transition } from '@headlessui/react'
import { toast, Toaster } from 'react-hot-toast'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { ProjectProvider } from '../contexts/ProjectContext'
import { useUser } from '../hooks/useUser'
import {
  Cog6ToothIcon,
  UserCircleIcon,
  Bars3Icon,
  XMarkIcon,
  QuestionMarkCircleIcon,
  SparklesIcon,
  PuzzlePieceIcon,
  ChevronDownIcon,
  PlusIcon,
  Squares2X2Icon,
  ChatBubbleLeftRightIcon,
  ClipboardDocumentListIcon,
  RocketLaunchIcon,
  FolderOpenIcon,
  EyeIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  CreditCardIcon,
  StarIcon,
  BellIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline'
import SupportTicketModal from '../components/SupportTicketModal'
import { API_BASE_URL, classNames, isNetworkError } from '../utils/constants'
import { normalizeStatus, mapStatusToLifecycleStage, getStageIndex } from '../utils/projectStatus'
import type { Project } from '../contexts/ProjectContext'

const navigation = [
  { name: 'Overview', to: '/overview', icon: Squares2X2Icon },
  { name: 'Tasks', to: '/tasks', icon: ClipboardDocumentListIcon },
  { name: 'Chat', to: '/chat', icon: ChatBubbleLeftRightIcon },
  { name: 'Files', to: '/files', icon: FolderOpenIcon },
  { name: 'Releases', to: '/releases', icon: RocketLaunchIcon },
  { name: 'Monitoring', to: '/monitoring', icon: EyeIcon },
  { name: 'Integrations', to: '/integrations', icon: PuzzlePieceIcon },
  { name: 'Billing', to: '/billing', icon: CreditCardIcon },
  { name: 'Settings', to: '/settings', icon: Cog6ToothIcon },
]

interface ProjectsResponse {
  success: boolean
  count: number
  projects: Project[]
}

export default function MainLayout() {
  const { user, logout, getAccessTokenSilently } = useAuth0()
  const { fetchUser, updateActiveProject, userData } = useUser()
  const navigate = useNavigate()
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMobileView, setIsMobileView] = useState(false)
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [projectsError, setProjectsError] = useState<string | null>(null)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadingFiles, setUploadingFiles] = useState<Set<string>>(new Set())
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false)
  const hasCheckedForProjects = useRef(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [unreadMessageCount, setUnreadMessageCount] = useState(0)
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0)
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const notificationPollingIntervalRef = useRef<NodeJS.Timeout | null>(null)

  interface ApiNotification {
    id: number
    message: string
    project_id: number
    marked_read: string | null
    created_at: string
    updated_at: string
    route: string | null
  }

  interface MarkReadResponse {
    success: boolean
    message: string
    notifications: ApiNotification[]
  }

  interface ApiNotificationsResponse {
    success: boolean
    count: number
    notifications: ApiNotification[]
    detail?: string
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

  const [notifications, setNotifications] = useState<Notification[]>([])
  
  const formatTimeAgo = (date: Date): string => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
    if (seconds < 60) return 'just now'
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    return `${days}d ago`
  }

  const fetchNotifications = useCallback(async () => {
    if (!selectedProject) {
      setNotifications([])
      return
    }

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/notifications?limit=10`, {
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

      const formattedNotifications: Notification[] = data.notifications.map((notification) => ({
        id: notification.id.toString(),
        type: 'task', // Default type
        message: notification.message,
        time: formatTimeAgo(new Date(notification.created_at)),
        read: notification.marked_read !== null,
        created_at: notification.created_at,
        route: notification.route || null,
      }))

      setNotifications(formattedNotifications)
    } catch (err) {
      console.error('Error fetching notifications:', err)
      setNotifications([])
    }
  }, [selectedProject, getAccessTokenSilently])

  // Poll for unread notifications
  const fetchUnreadNotifications = useCallback(async () => {
    if (!selectedProject?.id || !user?.sub) {
      setUnreadNotificationCount(0)
      return
    }

    // Don't poll if user is on the notifications tab
    if (location.pathname === '/notifications') {
      setUnreadNotificationCount(0)
      return
    }

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/notifications/unread`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch unread notifications: ${response.statusText}`)
      }

      const data = await response.json()
      
      if (data.success && typeof data.count === 'number') {
        setUnreadNotificationCount(data.count)
      } else {
        setUnreadNotificationCount(0)
      }
    } catch (err) {
      console.error('Error fetching unread notifications:', err)
      // Don't reset count on error to avoid flickering
    }
  }, [selectedProject?.id, user?.sub, getAccessTokenSilently, location.pathname, API_BASE_URL])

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

      // Refresh unread count after marking as read
      await fetchUnreadNotifications()
    } catch (err) {
      console.error('Error marking notifications as read:', err)
    }
  }, [getAccessTokenSilently, fetchNotifications, fetchUnreadNotifications])

  // Fetch notifications on mount and when project changes
  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  // Listen for notifications updated event from Notifications page
  useEffect(() => {
    const handleNotificationsUpdated = () => {
      fetchNotifications()
    }

    window.addEventListener('notifications-updated', handleNotificationsUpdated)
    return () => {
      window.removeEventListener('notifications-updated', handleNotificationsUpdated)
    }
  }, [fetchNotifications])
  
  // Use API-based unread count for display, fallback to local calculation if needed
  const unreadCount = unreadNotificationCount > 0 ? unreadNotificationCount : notifications.filter(n => !n.read).length

  // Poll for unread messages
  const fetchUnreadMessages = useCallback(async () => {
    if (!selectedProject?.id || !user?.sub) {
      setUnreadMessageCount(0)
      return
    }

    // Don't poll if user is on the chat tab
    if (location.pathname === '/chat') {
      setUnreadMessageCount(0)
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
        throw new Error(`Failed to fetch unread messages: ${response.statusText}`)
      }

      const data = await response.json()
      
      if (data.success && typeof data.count === 'number') {
        setUnreadMessageCount(data.count)
      } else {
        setUnreadMessageCount(0)
      }
    } catch (err) {
      console.error('Error fetching unread messages:', err)
      // Don't reset count on error to avoid flickering
    }
  }, [selectedProject?.id, user?.sub, getAccessTokenSilently, location.pathname, API_BASE_URL])

  // Set up polling for unread messages
  useEffect(() => {
    // Clear any existing interval
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }

    // Don't poll if user is on chat tab or no project selected
    if (location.pathname === '/chat' || !selectedProject?.id || !user?.sub) {
      setUnreadMessageCount(0)
      return
    }

    const startPolling = () => {
      // Only poll if tab is visible
      if (document.visibilityState === 'hidden') {
        return
      }

      // Fetch immediately
      fetchUnreadMessages()

      // Poll every 15 seconds for efficiency
      pollingIntervalRef.current = setInterval(() => {
        // Check visibility before each poll
        if (document.visibilityState === 'visible') {
          fetchUnreadMessages()
        }
      }, 15000)
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Tab became visible - start polling and fetch immediately
        if (!pollingIntervalRef.current) {
          startPolling()
        } else {
          // Already polling, just fetch immediately
          fetchUnreadMessages()
        }
      } else {
        // Tab became hidden - stop polling
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current)
          pollingIntervalRef.current = null
        }
      }
    }

    // Start polling if tab is visible
    if (document.visibilityState === 'visible') {
      startPolling()
    }

    // Listen for visibility changes
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [fetchUnreadMessages, location.pathname, selectedProject?.id, user?.sub])

  // Set up polling for unread notifications
  useEffect(() => {
    // Clear any existing interval
    if (notificationPollingIntervalRef.current) {
      clearInterval(notificationPollingIntervalRef.current)
      notificationPollingIntervalRef.current = null
    }

    // Don't poll if user is on notifications tab or no project selected
    if (location.pathname === '/notifications' || !selectedProject?.id || !user?.sub) {
      setUnreadNotificationCount(0)
      return
    }

    const startPolling = () => {
      // Only poll if tab is visible
      if (document.visibilityState === 'hidden') {
        return
      }

      // Fetch immediately
      fetchUnreadNotifications()

      // Poll every 60 seconds for efficiency
      notificationPollingIntervalRef.current = setInterval(() => {
        // Check visibility before each poll
        if (document.visibilityState === 'visible') {
          fetchUnreadNotifications()
        }
      }, 60000)
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Tab became visible - start polling and fetch immediately
        if (!notificationPollingIntervalRef.current) {
          startPolling()
        } else {
          // Already polling, just fetch immediately
          fetchUnreadNotifications()
        }
      } else {
        // Tab became hidden - stop polling
        if (notificationPollingIntervalRef.current) {
          clearInterval(notificationPollingIntervalRef.current)
          notificationPollingIntervalRef.current = null
        }
      }
    }

    // Start polling if tab is visible
    if (document.visibilityState === 'visible') {
      startPolling()
    }

    // Listen for visibility changes
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      if (notificationPollingIntervalRef.current) {
        clearInterval(notificationPollingIntervalRef.current)
        notificationPollingIntervalRef.current = null
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [fetchUnreadNotifications, location.pathname, selectedProject?.id, user?.sub])

  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read if not already read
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
    }
  }
  const [projectFormData, setProjectFormData] = useState({
    projectName: '',
    projectDescription: '',
    requirements: '',
    halfBakedProjectLink: '',
    launchDeadline: '',
  })
  const [urlError, setUrlError] = useState('')
  const [launchDateError, setLaunchDateError] = useState('')

  const totalSteps = 5
  
  // Fetch projects from API
  const fetchProjects = useCallback(async (activeProjectId?: number | null) => {
    if (!user) return

    setProjectsLoading(true)
    setProjectsError(null)

    try {
      let accessToken: string
      try {
        accessToken = await getAccessTokenSilently({
          authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE,
            scope: 'openid profile email',
          },
        })
      } catch (tokenError) {
        // Handle Auth0 token errors (network issues, etc.)
        const tokenErrorMessage = tokenError instanceof Error ? tokenError.message : ''
        const isNetworkErr = isNetworkError(tokenErrorMessage)

        const userFriendlyMessage = isNetworkErr
          ? 'Unable to connect. Please check your internet connection and try again.'
          : 'Failed to authenticate. Please try again.'

        setProjectsError(userFriendlyMessage)
        setProjectsLoading(false)
        return // Don't show toast for network errors on refresh
      }

      const response = await fetch(`${API_BASE_URL}/api/projects`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      const data: ProjectsResponse = await response.json()

      if (!response.ok) {
        const errorDetail = (data as any).detail || (data as any).message || ''
        const isNetworkError =
          errorDetail.includes('Token verification failed') ||
          errorDetail.includes('HTTPSConnectionPool') ||
          errorDetail.includes('Max retries exceeded') ||
          errorDetail.includes('NameResolutionError') ||
          errorDetail.includes('Failed to resolve')

        if (isNetworkError) {
          // Don't show toast for network errors - just set error state
          setProjectsError('Unable to connect. Please check your internet connection and try again.')
          setProjectsLoading(false)
          return
        }

        throw new Error(data.projects ? 'Failed to fetch projects' : errorDetail || 'Failed to fetch projects')
      }

      if (data.success && data.projects) {
        const sortedProjects = [...data.projects].sort((a, b) => a.name.localeCompare(b.name))
        setProjects(sortedProjects)
        
        // Set selected project based on active_project_id parameter or userData or first project
        setSelectedProject(prev => {
          // Use activeProjectId parameter if provided, otherwise fall back to userData
          const projectIdToUse = activeProjectId !== undefined ? activeProjectId : userData?.active_project_id
          
          if (projectIdToUse) {
            const activeProject = sortedProjects.find(p => p.id === projectIdToUse)
            if (activeProject) {
              return activeProject
            }
          }
          
          // If no project is selected, select the first one
          if (!prev && sortedProjects.length > 0) {
            return sortedProjects[0]
          }
          
          return prev
        })
        
        // If no projects exist, automatically open create project flow
        if (sortedProjects.length === 0 && !hasCheckedForProjects.current) {
          hasCheckedForProjects.current = true
          setIsNewProjectOpen(true)
        }
      }
    } catch (error) {
      console.error('Error fetching projects:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch projects. Please try again.'
      
      // Check if it's a network-related error
      const isNetworkError =
        errorMessage.includes('Token verification failed') ||
        errorMessage.includes('HTTPSConnectionPool') ||
        errorMessage.includes('Max retries exceeded') ||
        errorMessage.includes('NameResolutionError') ||
        errorMessage.includes('Failed to resolve') ||
        errorMessage.includes('Failed to fetch') ||
        errorMessage.includes('NetworkError')

      if (isNetworkError) {
        // Don't show toast for network errors - just set error state
        setProjectsError('Unable to connect. Please check your internet connection and try again.')
      } else {
        setProjectsError(errorMessage)
        toast.error(errorMessage, {
          duration: 5000,
          position: 'top-right',
          style: {
            background: '#ffffff',
            color: '#111827',
            padding: '12px 16px',
            borderRadius: '6px',
            fontSize: '12px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          },
          icon: <XMarkIcon className="h-5 w-5 text-red-600" />,
        })
      }
    } finally {
      setProjectsLoading(false)
    }
  }, [user, getAccessTokenSilently, userData])
  
  // Update selected project when switching
  const handleProjectChange = async (project: Project) => {
    setSelectedProject(project)
    // Update active_project_id in user data
    try {
      await updateActiveProject(project.id)
      toast.success(`Switched to "${project.name}"`, {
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
    } catch (error) {
      console.error('Failed to update active project:', error)
      // Don't show error toast as it's already shown in updateActiveProject
    }
  }

  // Unified upload handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const checkFileExists = async (fileName: string): Promise<boolean> => {
    if (!selectedProject?.id || !user?.sub) return false

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/files`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!response.ok) return false

      const data = await response.json()
      return data.success && data.files?.some((f: { name: string }) => f.name === fileName)
    } catch {
      return false
    }
  }

  const uploadFile = async (file: File) => {
    if (!selectedProject?.id || !user?.sub) {
      throw new Error('No project selected')
    }

    const fileExists = await checkFileExists(file.name)
    if (fileExists) {
      throw new Error(`A file named "${file.name}" already exists. Please rename the file or delete the existing one.`)
    }

    const fileId = `${Date.now()}-${file.name}`
    setUploadingFiles(prev => new Set(prev).add(fileId))

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/files`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || data.message || 'Upload failed')
      }

      return data
    } catch (err) {
      throw err
    } finally {
      setUploadingFiles(prev => {
        const next = new Set(prev)
        next.delete(fileId)
        return next
      })
    }
  }

  const handleFileUploads = async (files: File[]) => {
    if (files.length === 0 || !selectedProject?.id) return

    const totalFiles = files.length
    let successCount = 0
    let currentIndex = 0

    // Show initial loading toast
    const toastId = toast.loading(`0/${totalFiles} files uploaded`, {
      duration: Infinity,
      position: 'top-right',
      style: {
        background: '#ffffff',
        color: '#111827',
        padding: '12px 16px',
        borderRadius: '6px',
        fontSize: '12px',
        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
      },
    })

    for (const file of files) {
      currentIndex++
      try {
        await uploadFile(file)
        successCount++
        // Update toast with progress
        toast.loading(`${successCount}/${totalFiles} files uploaded`, {
          id: toastId,
          duration: Infinity,
          position: 'top-right',
          style: {
            background: '#ffffff',
            color: '#111827',
            padding: '12px 16px',
            borderRadius: '6px',
            fontSize: '12px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          },
        })
      } catch {
        // Update toast even on error to show progress
        toast.loading(`${successCount}/${totalFiles} files uploaded`, {
          id: toastId,
          duration: Infinity,
          position: 'top-right',
          style: {
            background: '#ffffff',
            color: '#111827',
            padding: '12px 16px',
            borderRadius: '6px',
            fontSize: '12px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          },
        })
        toast.error('File invalid or too large. Please email this file to your engineer directly.', {
          duration: 6000,
          position: 'top-right',
          style: {
            background: '#ffffff',
            color: '#111827',
            padding: '12px 16px',
            borderRadius: '6px',
            fontSize: '12px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          },
          icon: <XMarkIcon className="h-5 w-5 text-red-600" />,
        })
      }
    }

    // Show success message before dismissing
    if (successCount > 0) {
      toast.success(`${successCount}/${totalFiles} files uploaded`, {
        id: toastId,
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
      window.dispatchEvent(new CustomEvent('files-uploaded'))
    } else {
      // Dismiss if no files were uploaded successfully
      toast.dismiss(toastId)
    }
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    await handleFileUploads(Array.from(e.dataTransfer.files))
  }

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    await handleFileUploads(files)
  }

  // Project form handlers
  const handleProjectFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setProjectFormData(prev => ({
      ...prev,
      [name]: value,
    }))

    // Validate URL if it's the halfBakedProjectLink field
    if (name === 'halfBakedProjectLink' && value) {
      validateUrl(value)
    } else if (name === 'halfBakedProjectLink' && !value) {
      setUrlError('')
    }
  }

  const validateUrl = (url: string) => {
    // Remove any whitespace
    const trimmedUrl = url.trim()
    
    // If empty, no error
    if (!trimmedUrl) {
      setUrlError('')
      return true
    }

    // Try to validate URL - accept with or without protocol
    try {
      // If it doesn't start with http:// or https://, add https:// for validation
      const urlToValidate = trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')
        ? trimmedUrl
        : `https://${trimmedUrl}`
      
      new URL(urlToValidate)
      setUrlError('')
      return true
    } catch {
      setUrlError('Please enter a valid URL.')
      return false
    }
  }

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate launch date is required
    if (!projectFormData.launchDeadline || projectFormData.launchDeadline.trim() === '') {
      setLaunchDateError('Launch deadline is required')
      return
    }

    // Clear launch date error if validation passes
    setLaunchDateError('')

    // Validate URL if provided
    if (projectFormData.halfBakedProjectLink && !validateUrl(projectFormData.halfBakedProjectLink)) {
      return
    }

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      // Format specified_launch_date to ISO string if provided
      let launchDate: string | undefined
      if (projectFormData.launchDeadline) {
        const [year, month, day] = projectFormData.launchDeadline.split('-').map(Number)
        // Create date in UTC to avoid timezone issues
        const date = new Date(Date.UTC(year, month - 1, day))
        launchDate = date.toISOString()
      }

      const payload = {
        name: projectFormData.projectName,
        description: projectFormData.projectDescription,
        requirements: projectFormData.requirements,
        existing_link: projectFormData.halfBakedProjectLink || undefined,
        specified_launch_date: launchDate,
      }

      const response = await fetch(`${API_BASE_URL}/api/projects`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        const errorMessage = data.detail || 'Failed to create project'
        throw new Error(errorMessage)
      }

      // Get the created project ID from response and store project name before reset
      const createdProjectId = data.project?.id || data.id
      const createdProjectName = projectFormData.projectName

      toast.success('Project created successfully', {
      duration: 5000,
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

    // Reset all state
    setIsNewProjectOpen(false)
    setCurrentStep(1)
    setProjectFormData({
      projectName: '',
      projectDescription: '',
      requirements: '',
      halfBakedProjectLink: '',
      launchDeadline: '',
    })

      // Refresh projects list and user data
      hasCheckedForProjects.current = false
      
      // Fetch projects to get the newly created project
      const projectsResponse = await fetch(`${API_BASE_URL}/api/projects`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      const projectsData: ProjectsResponse = await projectsResponse.json()

      if (projectsResponse.ok && projectsData.success && projectsData.projects) {
        const sortedProjects = [...projectsData.projects].sort((a, b) => a.name.localeCompare(b.name))
        setProjects(sortedProjects)
        
        // Find the newly created project
        const newProject = createdProjectId 
          ? sortedProjects.find(p => p.id === createdProjectId)
          : sortedProjects.find(p => p.name === createdProjectName)
        
        if (newProject) {
          setSelectedProject(newProject)
          // Update active_project_id to the newly created project
          try {
            await updateActiveProject(newProject.id)
            await fetchUser()
          } catch (error) {
            console.error('Failed to update active project after creation:', error)
          }
        } else if (sortedProjects.length > 0) {
          // If not found, select first project
          setSelectedProject(sortedProjects[0])
          try {
            await updateActiveProject(sortedProjects[0].id)
            await fetchUser()
          } catch (error) {
            console.error('Failed to update active project after creation:', error)
          }
        }
      } else {
        // Fallback to regular fetchProjects
        await fetchProjects()
      }
    } catch (error) {
      console.error('Error creating project:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to create project. Please try again.'
      toast.error(errorMessage, {
        duration: 5000,
        position: 'top-right',
        style: {
          background: '#ffffff',
          color: '#111827',
          padding: '12px 16px',
          borderRadius: '6px',
          fontSize: '12px',
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        },
        icon: <XMarkIcon className="h-5 w-5 text-red-600" />,
      })
    }
  }

  const handleProjectCancel = () => {
    // Prevent closing if no projects exist (hard redirect requirement)
    if (projects.length === 0 && !projectsLoading) {
      return
    }
    
    setIsNewProjectOpen(false)
    setCurrentStep(1)
    // Reset form
    setProjectFormData({
      projectName: '',
      projectDescription: '',
      requirements: '',
      halfBakedProjectLink: '',
      launchDeadline: '',
    })
  }

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleStepSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (currentStep < totalSteps) {
      handleNext()
    } else {
      handleProjectSubmit(e)
    }
  }

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerWidth < 768 // md breakpoint
      setIsMobileView(isMobile)
      if (!isMobile) {
        setIsMobileMenuOpen(false)
      }
    }

    // Set initial value
    handleResize()

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Handle escape key to exit project flow
  useEffect(() => {
    if (!isNewProjectOpen) return

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Prevent closing if no projects exist (hard redirect requirement)
        if (projects.length === 0 && !projectsLoading) {
          return
        }
        handleProjectCancel()
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isNewProjectOpen, handleProjectCancel, projects.length, projectsLoading])

  // Track if initial data has been loaded for current user
  const hasLoadedInitialData = useRef(false)
  const lastUserId = useRef<string | undefined>(undefined)

  // Fetch user data when authenticated, then fetch projects
  useEffect(() => {
    // Reset if user changed
    if (lastUserId.current !== user?.sub) {
      hasLoadedInitialData.current = false
      lastUserId.current = user?.sub
    }

    const loadData = async () => {
      if (user && !hasLoadedInitialData.current) {
        hasLoadedInitialData.current = true
        const fetchedUserData = await fetchUser()
        // Fetch projects after user data is loaded, passing active_project_id directly
        await fetchProjects(fetchedUserData?.active_project_id ?? null)
      }
    }
    loadData()
    // Only run when user changes, not when functions change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  return (
    <div className="min-h-screen">
      <Toaster 
        position="top-right"
        toastOptions={{
          success: {
            iconTheme: {
              primary: '#16a34a',
              secondary: '#ffffff',
            },
          },
        }}
      />
      {/* Header */}
      <header className={classNames(
        "fixed top-0 z-40 flex h-14 w-full items-center justify-between border-b border-gray-200 bg-white px-4",
        isMobileView ? "" : "pl-6"
      )}>
        <div className="flex items-center gap-4">
          {isMobileView ? (
            <button
              type="button"
              className="bg-white text-gray-500 hover:text-gray-600 p-2 -m-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <span className="sr-only">Toggle sidebar</span>
              {isMobileMenuOpen ? (
                <XMarkIcon className="h-6 w-6" />
              ) : (
                <Bars3Icon className="h-6 w-6" />
              )}
            </button>
          ) : (
            <Link to="/overview" className="flex items-center gap-2 md:gap-3 group">
              <img src="/logo.svg" alt="Lively" className="h-8 md:h-12 w-auto" />
              <div className="hidden lg:flex items-center gap-3">
                <div className="h-6 w-px bg-gray-300"></div>
                <span className="text-sm font-medium italic text-gray-500 group-hover:text-gray-700 transition-colors">
                  Bring your ideas to life.
                </span>
              </div>
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!isNewProjectOpen && (
            <>
              {/* Preview Button */}
              {selectedProject?.preview_link && (
                <button
                  onClick={() => window.open(selectedProject.preview_link!, '_blank')}
                  className="relative flex items-center rounded-full bg-white text-sm p-2 hover:bg-gray-50 transition-colors min-h-[44px] min-w-[44px] justify-center"
                  title="Preview App"
                >
                  <EyeIcon className="h-6 w-6 text-gray-600" />
                </button>
              )}
              
              {/* Notifications */}
              <Menu as="div" className="relative">
                <div>
                  <Menu.Button 
                    onClick={() => fetchNotifications()}
                    className="relative flex items-center rounded-full bg-white text-sm p-2 hover:bg-gray-50 transition-colors min-h-[44px] min-w-[44px] justify-center"
                  >
                    <span className="sr-only">View notifications</span>
                    <BellIcon className="h-6 w-6 text-gray-600" />
                    {unreadCount > 0 && (
                      <span className={`absolute top-0 right-0 flex items-center justify-center rounded-full bg-primary-600 text-xs font-semibold text-white ${unreadCount > 9 ? 'h-5 w-5 px-0.5' : 'h-4 w-4'}`}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </Menu.Button>
                </div>
                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-200"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items className="absolute right-0 z-10 mt-2 w-80 max-w-[calc(100vw-2rem)] origin-top-right rounded-xl bg-white py-2 shadow-xl ring-1 ring-black ring-opacity-5 focus:outline-none border border-gray-100" style={{ backgroundColor: 'white' }}>
                    <div className="px-4 py-2 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                        {unreadCount > 0 && (
                          <span className="text-xs text-gray-500">{unreadCount} unread</span>
                        )}
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                          <BellIcon className="mx-auto h-8 w-8 text-gray-400" />
                          <p className="mt-2 text-sm text-gray-500">No notifications</p>
                        </div>
                      ) : (
                        notifications.map((notification) => (
                          <Menu.Item key={notification.id}>
                            {({ active, close }) => (
                              <div
                                onClick={async () => {
                                  await handleNotificationClick(notification)
                                  close()
                                }}
                                className={classNames(
                                  active ? 'bg-gray-50' : '',
                                  !notification.read ? 'bg-primary-50/30' : '',
                                  'px-4 py-3 border-b border-gray-100 last:border-b-0 cursor-pointer hover:bg-gray-50 transition-colors'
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
                                    <p className="text-xs text-gray-500 mt-0.5">{notification.time}</p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Menu.Item>
                        ))
                      )}
                    </div>
                    {notifications.length > 0 && (
                      <div className="px-4 py-2 border-t border-gray-200 space-y-2">
                        {unreadCount > 0 && (
                        <button 
                          onClick={handleMarkAllAsRead}
                          className="w-full text-center text-xs font-medium text-primary-600 hover:text-primary-700"
                        >
                          Mark all as read
                        </button>
                        )}
                        <Menu.Item>
                          {({ close }) => (
                            <Link
                              to="/notifications"
                              onClick={close}
                              className="block w-full text-center text-xs font-medium text-gray-600 hover:text-gray-900"
                            >
                              View all
                            </Link>
                          )}
                        </Menu.Item>
                      </div>
                    )}
                  </Menu.Items>
                </Transition>
              </Menu>
            </>
          )}

          {/* Profile Menu */}
          <Menu as="div" className="relative">
          <div>
            <Menu.Button className="flex items-center rounded-full bg-white text-sm p-2 -m-2 min-h-[44px] min-w-[44px] justify-center">
              <span className="sr-only">Open user menu</span>
              {user?.picture ? (
                <img
                  className="h-7 w-7 rounded-full"
                  src={user.picture}
                  alt={user?.name || 'User avatar'}
                />
              ) : (
                <UserCircleIcon className="h-7 w-7 text-gray-400" />
              )}
            </Menu.Button>
          </div>
          <Transition
            as={Fragment}
            enter="transition ease-out duration-200"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          >
            <Menu.Items className="absolute right-0 z-10 mt-2 w-64 max-w-[calc(100vw-2rem)] origin-top-right rounded-md bg-white py-3 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none" style={{ backgroundColor: 'white' }}>
              {/* User Info Section */}
              <div className="px-4 pb-3">
                <div className="flex items-center gap-3">
                  {user?.picture ? (
                    <img
                      className="h-10 w-10 rounded-full"
                      src={user.picture}
                      alt={user?.name || 'User avatar'}
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-500 text-sm font-medium text-white">
                      {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {user?.name || 'User'}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {user?.email || ''}
                    </p>
                  </div>
                </div>
              </div>

              {/* Separator */}
              <div className="border-t border-gray-200 my-2"></div>

              {/* Menu Items */}
              <div className="py-1">
                <Menu.Item>
                  {({ active }) => (
                    <Link
                      to="/profile"
                      className={classNames(
                        active ? 'bg-gray-100' : '',
                        'flex items-center gap-3 px-4 py-2 text-sm text-gray-700'
                      )}
                    >
                      <UserIcon className="h-4 w-4" />
                      <span>Your profile</span>
                    </Link>
                  )}
                </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={() => logout()}
                    className={classNames(
                        active ? 'bg-gray-100' : 'bg-white',
                        'flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-gray-700'
                    )}
                  >
                      <ArrowRightOnRectangleIcon className="h-4 w-4" />
                      <span>Log out</span>
                  </button>
                )}
              </Menu.Item>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>
        </div>
      </header>

      {/* Navigation sidebar */}
      {!isNewProjectOpen && (
      <nav
        className={classNames(
          'fixed left-0 z-30 flex h-[calc(100%-3.5rem)] w-56 md:w-56 transform flex-col bg-white shadow-lg transition-transform duration-200 ease-in-out',
          isMobileView ? (isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0',
          'top-14' // Always below header
        )}
      >
        {/* Project Switcher */}
        <div className="border-b border-gray-200 px-3 py-3">
          <Menu as="div" className="relative">
            <div>
              <Menu.Button 
                className="flex w-full items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                <SparklesIcon className="h-4 w-4 text-gray-500" />
                <span className="flex-1 truncate text-left">
                  {selectedProject ? selectedProject.name : projectsLoading ? 'Loading...' : 'No projects'}
                </span>
                <ChevronDownIcon className="h-4 w-4 text-gray-500" />
              </Menu.Button>
            </div>
            <Transition
              as={Fragment}
              enter="transition ease-out duration-200"
              enterFrom="transform opacity-0 scale-95"
              enterTo="transform opacity-100 scale-100"
              leave="transition ease-in duration-75"
              leaveFrom="transform opacity-100 scale-100"
              leaveTo="transform opacity-0 scale-95"
            >
              <Menu.Items className="absolute left-0 z-50 mt-2 w-64 origin-top-left rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none" style={{ backgroundColor: 'white' }}>
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                  Projects
                </div>
                {projectsLoading ? (
                  <div className="px-3 py-2 text-sm text-gray-500">Loading projects...</div>
                ) : projectsError ? (
                  <div className="px-3 py-2 text-sm text-red-600">{projectsError}</div>
                ) : projects.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-gray-500">No projects yet</div>
                ) : (
                  projects.map((project) => (
                  <Menu.Item key={project.id}>
                    {({ active }) => (
                      <button
                        onClick={() => {
                          handleProjectChange(project)
                        }}
                        className={classNames(
                          active ? 'bg-gray-100' : '',
                            selectedProject?.id === project.id ? 'bg-primary-50 text-primary-600' : 'text-gray-700',
                          'flex w-full items-center gap-2 px-3 py-2 text-sm'
                        )}
                      >
                        <SparklesIcon className="h-4 w-4" />
                        <span className="flex-1 text-left">{project.name}</span>
                          {selectedProject?.id === project.id && (
                          <span className="text-primary-600">✓</span>
                        )}
                      </button>
                    )}
                  </Menu.Item>
                  ))
                )}
                <div className="border-t border-gray-200 mt-1 pt-1">
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={() => {
                          setIsNewProjectOpen(true)
                        }}
                        className={classNames(
                          active ? 'bg-gray-100' : 'bg-white',
                          'flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700'
                        )}
                      >
                        <PlusIcon className="h-4 w-4" />
                        <span>New Project</span>
                      </button>
                    )}
                  </Menu.Item>
                </div>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>

        {/* Your Engineer Section */}
        {normalizeStatus(selectedProject?.status) !== 'queued' && selectedProject?.assigned_engineer && (
          <div className="border-b border-gray-200 px-3 py-3">
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Your Engineer
            </div>
            <div className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex-shrink-0">
                {selectedProject.assigned_engineer.picture ? (
                  <img
                    src={selectedProject.assigned_engineer.picture}
                    alt={selectedProject.assigned_engineer.name || 'Engineer'}
                    className="h-12 w-12 rounded-full border-2 border-white shadow-sm"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full border-2 border-white shadow-sm bg-gray-300 flex items-center justify-center">
                    <UserCircleIcon className="h-8 w-8 text-gray-500" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-gray-900 truncate">
                  {selectedProject.assigned_engineer.name || 'Engineer'}
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="flex items-center gap-1">
                    <StarIcon className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />
                    <span className="text-xs font-medium text-gray-700">
                      {selectedProject.assigned_engineer.rating.toFixed(1)}
                    </span>
                    <span className="text-xs text-gray-500">
                      ({selectedProject.assigned_engineer.review_count})
                    </span>
                  </div>
                  {selectedProject.assigned_engineer.github_profile && (
                    <a
                      href={selectedProject.assigned_engineer.github_profile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                      aria-label="GitHub"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                      </svg>
                    </a>
                  )}
                  {selectedProject.assigned_engineer.linkedin_profile && (
                    <a
                      href={selectedProject.assigned_engineer.linkedin_profile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-blue-600 transition-colors"
                      aria-label="LinkedIn"
                    >
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                    </a>
                  )}
              </div>
            </div>
          </div>
        </div>
        )}
        
        <div className="mt-2 flex-1 px-2">
          {navigation
            .filter((item) => {
              const normalizedStatus = normalizeStatus(selectedProject?.status)
              const lifecycleStage = mapStatusToLifecycleStage(selectedProject?.status)
              const stageIndex = lifecycleStage ? getStageIndex(lifecycleStage) : -1
              
              // Hide Chat tab when project is queued
              if (normalizedStatus === 'queued' && item.name === 'Chat') {
                return false
              }
              
              // Hide Billing tab before "quoted" stage (queued, assigned, scoped)
              // Billing should be visible from "quoted" onwards (quoted, approved, and all post-launch statuses)
              if (item.name === 'Billing') {
                // If it's a pre-launch stage, check if it's before "quoted" (index < 3)
                // "quoted" is at index 3 in the lifecycle stages
                if (lifecycleStage && stageIndex < 3) {
                  return false
                }
                // If it's not a pre-launch stage (post-launch or completed), show it
                if (!lifecycleStage) {
                  return true
                }
              }
              
              return true
            })
            .map((item) => {
            const isChatItem = item.name === 'Chat'
            const showUnreadBadge = isChatItem && unreadMessageCount > 0 && location.pathname !== '/chat'
            
            return (
              <NavLink
                key={item.name}
                to={item.to}
                onClick={() => {
                  isMobileView && setIsMobileMenuOpen(false)
                  // Clear unread count when navigating to chat
                  if (isChatItem) {
                    setUnreadMessageCount(0)
                  }
                }}
                className={({ isActive }) =>
                  classNames(
                    isActive
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                    'group flex items-center rounded-md px-3 py-2.5 text-sm font-medium min-h-[44px]'
                  )
                }
              >
                <item.icon
                  className="mr-2 h-4 w-4 flex-shrink-0"
                  aria-hidden="true"
                />
                <span className="flex-1">{item.name}</span>
                {showUnreadBadge && (
                  <span className="ml-2 flex items-center justify-center min-w-[1.5rem] h-5 px-1.5 rounded-full bg-primary-600 text-xs font-semibold text-white">
                    {unreadMessageCount > 99 ? '99+' : unreadMessageCount}
                  </span>
                )}
              </NavLink>
            )
          })}
        </div>

        {/* Upload Status */}
        {uploadingFiles.size > 0 && (
          <div className="space-y-2">
            <div className="bg-primary-50 rounded-lg p-2 border border-primary-200">
              <div className="flex items-center justify-center">
                <svg className="h-4 w-4 text-primary-600 mr-2 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="text-xs text-primary-700 font-medium">
                  Uploading file(s)...
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Upload Section */}
        <div className="border-t border-gray-200 px-2 py-3">
          <div className="space-y-3">
            {/* File Upload */}
            <div className="relative">
              <div
                className={classNames(
                  'border-2 border-dashed rounded-lg p-3 text-center transition-colors cursor-pointer',
                  isDragOver
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-300 hover:border-gray-400'
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <svg className="mx-auto h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-xs text-gray-600 mt-1">
                  <span className="font-medium text-primary-600">Upload Files</span>
                </p>
                <p className="text-xs text-gray-500">
                  Drag & drop or click
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileInput}
                className="hidden"
              />
            </div>

          </div>
        </div>

        {/* Help button */}
        <div className="border-t border-gray-200 px-2 py-2">
          <button
            onClick={() => setIsSupportModalOpen(true)}
            className="flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900"
            style={{ backgroundColor: 'transparent' }}
          >
            <QuestionMarkCircleIcon className="mr-2 h-4 w-4" aria-hidden="true" />
            Help & Support
          </button>
        </div>
      </nav>
      )}

      {/* Main content */}
      <div className={classNames(
        'pt-14 transition-[padding] duration-200 ease-in-out',
        isNewProjectOpen ? 'pl-0 h-screen overflow-hidden' : (isMobileView ? 'pl-0' : 'pl-56')
      )}>
        <main className={classNames(
          isNewProjectOpen ? 'h-full p-4 md:p-6' : 'p-4 md:p-6'
        )}>
          <div className={classNames(
            'mx-auto max-w-7xl',
            isNewProjectOpen ? 'h-full flex flex-col' : ''
          )}>
            {isNewProjectOpen ? (
              <div className="mx-auto max-w-4xl md:max-w-4xl w-full h-full flex flex-col">
                {/* Close Button - Hidden when no projects exist (hard redirect) */}
                {projects.length > 0 && (
                <div className="flex justify-end pb-4 flex-shrink-0">
                  <button
                    onClick={handleProjectCancel}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-lg"
                    aria-label="Close"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                )}
                
                {/* Project Name Title */}
                {projectFormData.projectName && (
                  <div className="flex justify-center pb-4 md:pb-6 flex-shrink-0">
                    <h1 className="text-xl md:text-3xl font-bold text-gray-900 text-center px-4">
                      {projectFormData.projectName}
                    </h1>
                  </div>
                )}
                
                {/* Progress Steps */}
                <div className="pb-4 md:pb-6 flex-shrink-0">
                  <div className="mb-3 md:mb-4">
                    <p className="text-base md:text-lg text-gray-600 text-center">Step {currentStep} of {totalSteps}</p>
                  </div>
                  <div className="flex items-center justify-center overflow-x-auto px-2">
                    {[1, 2, 3, 4, 5].map((step) => (
                      <div key={step} className="flex items-center">
                        <div className="flex flex-col items-center">
                          <div
                            className={classNames(
                              'w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-xs md:text-sm font-semibold transition-all',
                              step < currentStep
                                ? 'bg-primary-600 text-white'
                                : step === currentStep
                                ? 'bg-primary-600 text-white ring-2 md:ring-4 ring-primary-200'
                                : 'bg-gray-200 text-gray-600'
                            )}
                          >
                            {step < currentStep ? (
                              <svg className="w-4 h-4 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : (
                              step
                            )}
                          </div>
                          <div className={classNames(
                            'mt-2 text-xs font-medium hidden sm:block',
                            step <= currentStep ? 'text-gray-900' : 'text-gray-500'
                          )}>
                            {step === 1 && 'Name'}
                            {step === 2 && 'Description'}
                            {step === 3 && 'Requirements'}
                            {step === 4 && 'Link'}
                            {step === 5 && 'Deadline'}
                          </div>
                        </div>
                        {step < totalSteps && (
                          <div className={classNames(
                            'w-8 md:w-16 h-1 mx-1 md:mx-3 transition-all',
                            step < currentStep ? 'bg-primary-600' : 'bg-gray-200'
                          )} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleStepSubmit} className="flex-1 flex flex-col min-h-0">
                  <div className="flex-1 flex items-center justify-center min-h-0">
                    <div className="w-full max-w-2xl h-full flex flex-col">
                      {/* Step 1: Project Name */}
                      {currentStep === 1 && (
                        <div className="space-y-4 md:space-y-6">
                          <div>
                            <label htmlFor="projectName" className="block text-base md:text-lg font-semibold text-gray-900 mb-2 md:mb-3">
                              What's your project name?
                            </label>
                            <input
                              type="text"
                              name="projectName"
                              id="projectName"
                              required
                              value={projectFormData.projectName}
                              onChange={handleProjectFormChange}
                              className="block w-full rounded-xl border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-2 focus:ring-primary-500 text-base md:text-lg px-4 md:px-6 py-3 md:py-4 border bg-white hover:border-gray-400"
                              placeholder="Project Name"
                              autoFocus
                            />
                          </div>
                        </div>
                      )}

                      {/* Step 2: Project Description */}
                      {currentStep === 2 && (
                        <div className="space-y-4 md:space-y-6">
                          <div>
                            <label htmlFor="projectDescription" className="block text-base md:text-lg font-semibold text-gray-900 mb-2 md:mb-3">
                              Describe your project
                            </label>
                            <textarea
                              name="projectDescription"
                              id="projectDescription"
                              rows={6}
                              required
                              value={projectFormData.projectDescription}
                              onChange={handleProjectFormChange}
                              className="block w-full rounded-xl border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-2 focus:ring-primary-500 text-sm md:text-base px-4 md:px-6 py-3 md:py-4 border resize-none bg-white hover:border-gray-400"
                              placeholder="A brief overview of your project"
                              autoFocus
                            />
                          </div>
                        </div>
                      )}

                      {/* Step 3: Requirements */}
                      {currentStep === 3 && (
                        <div className="space-y-4 md:space-y-6">
                          <div className="flex flex-col h-full">
                            <label htmlFor="requirements" className="block text-base md:text-lg font-semibold text-gray-900 mb-2 md:mb-3">
                              What are the key requirements?
                            </label>
                            <textarea
                              name="requirements"
                              id="requirements"
                              rows={6}
                              required
                              value={projectFormData.requirements}
                              onChange={handleProjectFormChange}
                              className="block w-full rounded-xl border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-2 focus:ring-primary-500 text-sm md:text-base px-4 md:px-6 py-3 md:py-4 border resize-none bg-white hover:border-gray-400"
                              placeholder="List or link to the key requirements and features for this project"
                              autoFocus
                            />
                          </div>
                        </div>
                      )}

                      {/* Step 4: Link to Half Baked Project */}
                      {currentStep === 4 && (
                        <div className="space-y-4 md:space-y-6">
                          <div>
                            <label htmlFor="halfBakedProjectLink" className="block text-base md:text-lg font-semibold text-gray-900 mb-2 md:mb-3">
                              Link to existing project <span className="text-gray-400 font-normal text-xs md:text-sm">(optional)</span>
                            </label>
                            <input
                              type="text"
                              name="halfBakedProjectLink"
                              id="halfBakedProjectLink"
                              value={projectFormData.halfBakedProjectLink}
                              onChange={handleProjectFormChange}
                              onBlur={(e) => {
                                if (e.target.value) {
                                  validateUrl(e.target.value)
                                }
                              }}
                              className={classNames(
                                'block w-full rounded-xl shadow-sm transition-all focus:ring-2 focus:ring-primary-500 text-base md:text-lg px-4 md:px-6 py-3 md:py-4 border bg-white hover:border-gray-400',
                                urlError
                                  ? 'border-red-500 focus:border-red-500'
                                  : 'border-gray-300 focus:border-primary-500'
                              )}
                              placeholder="A link to whatever you might have so far"
                              autoFocus
                            />
                            {urlError && (
                              <div className="mt-2 relative">
                                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2">
                                  <div className="bg-gray-100 rounded-lg px-3 py-2 shadow-lg border border-gray-200">
                                    <div className="flex items-center gap-2">
                                      <svg className="w-4 h-4 text-orange-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                      </svg>
                                      <span className="text-sm text-gray-700 whitespace-nowrap">{urlError}</span>
                                    </div>
                                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full">
                                      <div className="w-2 h-2 bg-gray-100 border-r border-b border-gray-200 transform rotate-45"></div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Step 5: Launch Deadline */}
                      {currentStep === 5 && (
                        <div className="space-y-4 md:space-y-6">
                          <div>
                            <label htmlFor="launchDeadline" className="block text-base md:text-lg font-semibold text-gray-900 mb-2 md:mb-3">
                              When is your launch deadline?
                            </label>
                            <div className="w-full relative">
                              <DatePicker
                                selected={projectFormData.launchDeadline ? (() => {
                                  // Parse date string in local time to avoid timezone issues
                                  const [year, month, day] = projectFormData.launchDeadline.split('-').map(Number)
                                  return new Date(year, month - 1, day)
                                })() : null}
                                onChange={(date: Date | null) => {
                                  if (date) {
                                    // Format date in local time to avoid timezone issues
                                    const year = date.getFullYear()
                                    const month = String(date.getMonth() + 1).padStart(2, '0')
                                    const day = String(date.getDate()).padStart(2, '0')
                                    const formattedDate = `${year}-${month}-${day}`
                                    handleProjectFormChange({
                                      target: { name: 'launchDeadline', value: formattedDate }
                                    } as React.ChangeEvent<HTMLInputElement>)
                                    // Clear error when date is selected
                                    setLaunchDateError('')
                                  }
                                }}
                                minDate={new Date()}
                                dateFormat="MMMM d, yyyy"
                                placeholderText="Select a date"
                                className={`block w-full rounded-xl shadow-sm transition-all focus:ring-2 text-base md:text-lg px-4 md:px-6 py-3 md:py-4 border bg-white hover:border-gray-400 ${
                                  launchDateError
                                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                                    : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                                }`}
                                wrapperClassName="w-full"
                                autoFocus
                                calendarClassName="!rounded-xl !border-gray-200 !shadow-xl"
                                dayClassName={() => {
                                  return '!rounded-lg hover:!bg-primary-50'
                                }}
                                popperClassName="react-datepicker-popper-custom"
                                popperPlacement="bottom-start"
                                popperModifiers={[
                                  {
                                    name: 'flip',
                                    enabled: false,
                                  },
                                ] as any}
                              />
                              {launchDateError && (
                                <p className="mt-2 text-sm text-red-600 flex items-center gap-1.5">
                                  <XMarkIcon className="h-4 w-4 flex-shrink-0" />
                                  <span>{launchDateError}</span>
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex items-center justify-between gap-3 md:gap-4 pt-4 md:pt-6 border-t border-gray-200 flex-shrink-0 mt-auto">
                    {(projects.length > 0 || currentStep > 1) && (
                    <button
                      type="button"
                      onClick={currentStep === 1 ? handleProjectCancel : handleBack}
                      className="rounded-xl bg-white px-4 md:px-6 py-2.5 md:py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all border border-gray-300 hover:border-gray-400"
                    >
                      {currentStep === 1 ? 'Cancel' : 'Back'}
                    </button>
                    )}
                    <button
                      type="submit"
                      className="rounded-xl bg-primary-600 px-6 md:px-8 py-2.5 md:py-3 text-sm font-semibold text-white shadow-md hover:bg-primary-700 hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ml-auto"
                    >
                      {currentStep === totalSteps ? 'Create Project' : 'Next'}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
            <ProjectProvider 
              selectedProject={selectedProject} 
              refreshProjects={fetchProjects}
              refreshUser={fetchUser}
              updateActiveProject={updateActiveProject}
            >
            <Outlet />
            </ProjectProvider>
            )}
          </div>
        </main>
      </div>

      {/* Mobile menu backdrop */}
      {isMobileMenuOpen && isMobileView && (
        <div
          className="fixed inset-0 z-20 bg-black bg-opacity-25 transition-opacity duration-200 ease-in-out"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Support ticket modal */}
      <SupportTicketModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
        selectedProject={selectedProject}
      />
    </div>
  )
} 