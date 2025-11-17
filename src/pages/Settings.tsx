import { useState, useEffect } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import {
  BellIcon,
  EnvelopeIcon,
  CheckCircleIcon,
  PlusIcon,
  TrashIcon,
  XCircleIcon,
  KeyIcon,
  ExclamationTriangleIcon,
  PencilIcon,
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'
import { useProject } from '../contexts/ProjectContext'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

interface NotificationPreferences {
  email: {
    enabled: boolean
    releases: boolean
    tasks: boolean
    monitoring: boolean
    billing: boolean
  }
  inApp: {
    enabled: boolean
    releases: boolean
    tasks: boolean
    monitoring: boolean
  }
}

interface ConfigEntry {
  id: string
  key: string
  value: string
}

interface Project {
  id: number
  owner_id: string
  name: string
  description: string
  requirements: string
  existing_link: string | null
  launch_date: string | null
  created_at: string
}

interface ProjectsResponse {
  success: boolean
  count: number
  projects: Project[]
}

export default function Settings() {
  const { getAccessTokenSilently } = useAuth0()
  const { selectedProject, refreshProjects, refreshUser, updateActiveProject } = useProject()
  const [projectNameInput, setProjectNameInput] = useState('')
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  
  // Project edit form state
  const [projectEditForm, setProjectEditForm] = useState({
    name: '',
    description: '',
    launchDeadline: '',
  })
  const [isUpdatingProject, setIsUpdatingProject] = useState(false)
  const [launchDateError, setLaunchDateError] = useState('')

  const [notifications, setNotifications] = useState<NotificationPreferences>({
    email: {
      enabled: true,
      releases: true,
      tasks: true,
      monitoring: true,
      billing: true,
    },
    inApp: {
      enabled: true,
      releases: true,
      tasks: true,
      monitoring: true,
    },
  })

  const [configs, setConfigs] = useState<ConfigEntry[]>([
    { id: '1', key: 'API_URL', value: 'https://api.example.com' },
    { id: '2', key: 'ENVIRONMENT', value: 'production' },
    { id: '3', key: 'MAX_RETRIES', value: '3' },
  ])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const [isSaving, setIsSaving] = useState(false)

  // Check if project name matches exactly
  const projectNameMatches = selectedProject ? projectNameInput.trim() === selectedProject.name : false

  // Initialize project edit form when selectedProject changes
  useEffect(() => {
    if (selectedProject) {
      // Format launch_date from ISO string to YYYY-MM-DD for DatePicker
      let launchDateFormatted = ''
      if (selectedProject.launch_date) {
        const date = new Date(selectedProject.launch_date)
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')
        launchDateFormatted = `${year}-${month}-${day}`
      }
      
      setProjectEditForm({
        name: selectedProject.name || '',
        description: selectedProject.description || '',
        launchDeadline: launchDateFormatted,
      })
    }
  }, [selectedProject])

  // Handle project update
  const handleUpdateProject = async () => {
    if (!selectedProject) return

    // Validate launch date is required
    if (!projectEditForm.launchDeadline || projectEditForm.launchDeadline.trim() === '') {
      setLaunchDateError('Launch deadline is required')
      return
    }

    setLaunchDateError('')
    setIsUpdatingProject(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      // Format launch_date to ISO string
      let launchDate: string | undefined
      if (projectEditForm.launchDeadline) {
        const [year, month, day] = projectEditForm.launchDeadline.split('-').map(Number)
        const date = new Date(Date.UTC(year, month - 1, day))
        launchDate = date.toISOString()
      }

      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: projectEditForm.name,
          description: projectEditForm.description,
          launch_date: launchDate,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.detail || 'Failed to update project')
      }

      toast.success('Project updated successfully', {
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

      // Refresh projects list
      if (refreshProjects) {
        await refreshProjects()
      }
    } catch (error) {
      console.error('Error updating project:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to update project. Please try again.'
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
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
    } finally {
      setIsUpdatingProject(false)
    }
  }

  // Delete project
  const handleDeleteProject = async () => {
    if (!selectedProject || !projectNameMatches) return

    setIsDeleting(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.detail || 'Failed to delete project')
      }

      // Handle successful deletion response
      if (data.success) {
        toast.success(data.message || 'Project deleted successfully', {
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

        setShowDeleteDialog(false)
        setProjectNameInput('')

        // Fetch updated projects list to determine new active project
        const projectsResponse = await fetch(`${API_BASE_URL}/api/projects`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        })

        const projectsData: ProjectsResponse = await projectsResponse.json()

        // Update active_project_id to first project if any remain, otherwise null
        let newActiveProjectId: number | null = null
        if (projectsData.success && projectsData.projects && projectsData.projects.length > 0) {
          newActiveProjectId = projectsData.projects[0].id
        }

        if (updateActiveProject) {
          await updateActiveProject(newActiveProjectId)
        }

        // Refresh user data to get updated active_project_id
        if (refreshUser) {
          await refreshUser()
        }

        // Refresh projects list with the updated active project ID
        if (refreshProjects) {
          await refreshProjects(newActiveProjectId)
        }
      }
    } catch (error) {
      console.error('Error deleting project:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete project. Please try again.'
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
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsSaving(false)
    toast.success('Settings saved', {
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
  }

  const toggleNotification = (
    category: keyof NotificationPreferences,
    subcategory?: keyof NotificationPreferences['email']
  ) => {
    setNotifications((prev) => {
      if (subcategory) {
        const categoryData = prev[category]
        return {
          ...prev,
          [category]: {
            ...categoryData,
            [subcategory]: !(categoryData as any)[subcategory],
          },
        }
      }
      return {
        ...prev,
        [category]: {
          ...prev[category],
          enabled: !prev[category].enabled,
        },
      }
    })
  }

  const handleAddConfig = () => {
    if (!newKey.trim() || !newValue.trim()) {
      toast.error('Please enter both setting name and value', {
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
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      return
    }

    if (configs.some(c => c.key === newKey.trim())) {
      toast.error('Setting name already exists', {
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
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      return
    }

    const newConfig: ConfigEntry = {
      id: Date.now().toString(),
      key: newKey.trim(),
      value: newValue.trim(),
    }

    setConfigs([...configs, newConfig])
    setNewKey('')
    setNewValue('')
    setIsAdding(false)
    toast.success('Configuration added', {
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

  const handleDeleteConfig = (id: string) => {
    setConfigs(configs.filter(c => c.id !== id))
    toast.success('Configuration removed', {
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

  const handleUpdateConfig = (id: string, key: string, value: string) => {
    if (!key.trim() || !value.trim()) {
      toast.error('Please enter both setting name and value', {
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
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      return
    }

    if (configs.some(c => c.id !== id && c.key === key.trim())) {
      toast.error('Setting name already exists', {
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
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
      return
    }

    setConfigs(configs.map(c => 
      c.id === id ? { ...c, key: key.trim(), value: value.trim() } : c
    ))
    setEditingId(null)
    toast.success('Configuration updated', {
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

  const ToggleSwitch = ({
    enabled,
    onChange,
  }: {
    enabled: boolean
    onChange: () => void
  }) => (
    <button
      onClick={onChange}
      className={`relative inline-flex h-7 w-14 items-center rounded-full px-1 transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
        enabled ? 'bg-emerald-500' : 'bg-gray-200'
      }`}
      role="switch"
      aria-checked={enabled}
    >
      <span
        className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform duration-300 ease-in-out ${
          enabled ? 'translate-x-[28px]' : 'translate-x-0'
        }`}
      />
    </button>
  )

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage project settings, notifications, and app configuration
        </p>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center space-x-3">
            <BellIcon className="h-6 w-6 text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900">Notifications</h2>
          </div>
        </div>
        <div className="p-8">
          <div className="space-y-8">
            {/* Email Notifications */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">Email</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Get updates sent to your email</p>
                  </div>
                </div>
                <ToggleSwitch
                  enabled={notifications.email.enabled}
                  onChange={() => toggleNotification('email')}
                />
              </div>
              {notifications.email.enabled && (
                <div className="ml-8 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">New releases</span>
                    <ToggleSwitch
                      enabled={notifications.email.releases}
                      onChange={() => toggleNotification('email', 'releases')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Task updates</span>
                    <ToggleSwitch
                      enabled={notifications.email.tasks}
                      onChange={() => toggleNotification('email', 'tasks')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">System status</span>
                    <ToggleSwitch
                      enabled={notifications.email.monitoring}
                      onChange={() => toggleNotification('email', 'monitoring')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Billing updates</span>
                    <ToggleSwitch
                      enabled={notifications.email.billing}
                      onChange={() => toggleNotification('email', 'billing')}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* In-App Notifications */}
            <div className="pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <BellIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">In-App</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Show notifications while you're using the app</p>
                  </div>
                </div>
                <ToggleSwitch
                  enabled={notifications.inApp.enabled}
                  onChange={() => toggleNotification('inApp')}
                />
              </div>
              {notifications.inApp.enabled && (
                <div className="ml-8 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">New releases</span>
                    <ToggleSwitch
                      enabled={notifications.inApp.releases}
                      onChange={() => toggleNotification('inApp', 'releases')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Task updates</span>
                    <ToggleSwitch
                      enabled={notifications.inApp.tasks}
                      onChange={() => toggleNotification('inApp', 'tasks')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">System status</span>
                    <ToggleSwitch
                      enabled={notifications.inApp.monitoring}
                      onChange={() => toggleNotification('inApp', 'monitoring')}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Project Details */}
      {selectedProject ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center space-x-3">
              <PencilIcon className="h-6 w-6 text-gray-400" />
              <h2 className="text-xl font-semibold text-gray-900">Project Details</h2>
            </div>
          </div>
          <div className="p-8">
            <div className="space-y-6">
              {/* Project Name */}
              <div>
                <label htmlFor="project-name" className="block text-sm font-medium text-gray-700 mb-2">
                  Project Name
                </label>
                <input
                  id="project-name"
                  type="text"
                  value={projectEditForm.name}
                  onChange={(e) => setProjectEditForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter project name"
                />
              </div>

              {/* Project Description */}
              <div>
                <label htmlFor="project-description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  id="project-description"
                  rows={4}
                  value={projectEditForm.description}
                  onChange={(e) => setProjectEditForm(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  placeholder="Enter project description"
                />
              </div>

              {/* Launch Deadline */}
              <div>
                <label htmlFor="project-launch-deadline" className="block text-sm font-medium text-gray-700 mb-2">
                  Launch Deadline
                </label>
                <DatePicker
                  selected={projectEditForm.launchDeadline ? (() => {
                    const [year, month, day] = projectEditForm.launchDeadline.split('-').map(Number)
                    return new Date(year, month - 1, day)
                  })() : null}
                  onChange={(date: Date | null) => {
                    if (date) {
                      const year = date.getFullYear()
                      const month = String(date.getMonth() + 1).padStart(2, '0')
                      const day = String(date.getDate()).padStart(2, '0')
                      const formattedDate = `${year}-${month}-${day}`
                      setProjectEditForm(prev => ({ ...prev, launchDeadline: formattedDate }))
                      setLaunchDateError('')
                    } else {
                      setProjectEditForm(prev => ({ ...prev, launchDeadline: '' }))
                    }
                  }}
                  minDate={new Date()}
                  dateFormat="MMMM d, yyyy"
                  placeholderText="Select launch deadline"
                  className={`w-full px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 ${
                    launchDateError
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                      : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'
                  }`}
                  wrapperClassName="w-full"
                />
                {launchDateError && (
                  <p className="mt-2 text-sm text-red-600 flex items-center gap-1.5">
                    <XCircleIcon className="h-4 w-4 flex-shrink-0" />
                    <span>{launchDateError}</span>
                  </p>
                )}
              </div>

              {/* Update Button */}
              <div className="flex justify-end pt-4 border-t border-gray-200">
                <button
                  onClick={handleUpdateProject}
                  disabled={isUpdatingProject}
                  className="px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-semibold shadow-sm"
                >
                  {isUpdatingProject ? 'Updating...' : 'Update Project'}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center space-x-3">
              <PencilIcon className="h-6 w-6 text-gray-400" />
              <h2 className="text-xl font-semibold text-gray-900">Project Details</h2>
            </div>
          </div>
          <div className="p-8">
            <p className="text-sm text-gray-500">No project selected</p>
          </div>
        </div>
      )}

      {/* App Configuration */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
              <KeyIcon className="h-6 w-6 text-gray-400" />
              <h2 className="text-xl font-semibold text-gray-900">App Configuration</h2>
            </div>
            {!isAdding && (
              <button
                onClick={() => setIsAdding(true)}
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Entry
              </button>
            )}
          </div>
        </div>
        <div className="p-8">
          <div className="divide-y divide-gray-200">
            {/* Add New Entry Form */}
            {isAdding && (
              <div className="pb-6 mb-6 bg-gray-50 -mx-8 px-8 py-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div className="md:col-span-2">
                    <label htmlFor="new-key" className="block text-sm font-medium text-gray-700 mb-1">
                      Setting Name
                    </label>
                    <input
                      id="new-key"
                      type="text"
                      value={newKey}
                      onChange={(e) => setNewKey(e.target.value)}
                      placeholder="e.g., API URL"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddConfig()
                        } else if (e.key === 'Escape') {
                          setIsAdding(false)
                          setNewKey('')
                          setNewValue('')
                        }
                      }}
                      autoFocus
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="new-value" className="block text-sm font-medium text-gray-700 mb-1">
                      Setting Value
                    </label>
                    <input
                      id="new-value"
                      type="text"
                      value={newValue}
                      onChange={(e) => setNewValue(e.target.value)}
                      placeholder="e.g., https://api.example.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddConfig()
                        } else if (e.key === 'Escape') {
                          setIsAdding(false)
                          setNewKey('')
                          setNewValue('')
                        }
                      }}
                    />
                  </div>
                  <div className="flex items-end space-x-2">
                    <button
                      onClick={handleAddConfig}
                      className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setIsAdding(false)
                        setNewKey('')
                        setNewValue('')
                      }}
                      className="px-4 py-2 bg-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Configuration Entries */}
            {configs.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm text-gray-500">No configuration entries yet</p>
                <p className="text-xs text-gray-400 mt-1">Click "Add Entry" to create your first configuration</p>
              </div>
            ) : (
              configs.map((config) => (
                <div key={config.id} className="py-6 hover:bg-gray-50 transition-colors">
                  {editingId === config.id ? (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Setting Name
                        </label>
                        <input
                          type="text"
                          value={config.key}
                          onChange={(e) => {
                            setConfigs(configs.map(c => 
                              c.id === config.id ? { ...c, key: e.target.value } : c
                            ))
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleUpdateConfig(config.id, config.key, config.value)
                            } else if (e.key === 'Escape') {
                              setEditingId(null)
                            }
                          }}
                          autoFocus
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Setting Value
                        </label>
                        <input
                          type="text"
                          value={config.value}
                          onChange={(e) => {
                            setConfigs(configs.map(c => 
                              c.id === config.id ? { ...c, value: e.target.value } : c
                            ))
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleUpdateConfig(config.id, config.key, config.value)
                            } else if (e.key === 'Escape') {
                              setEditingId(null)
                            }
                          }}
                        />
                      </div>
                      <div className="flex items-end space-x-2">
                        <button
                          onClick={() => handleUpdateConfig(config.id, config.key, config.value)}
                          className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-4 py-2 bg-gray-200 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-300 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1">Setting Name</p>
                          <p className="text-sm font-semibold text-gray-900 font-mono">{config.key}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 mb-1">Setting Value</p>
                          <p className="text-sm text-gray-700 font-mono break-all">{config.value}</p>
                        </div>
                      </div>
                      <div className="ml-6 flex items-center space-x-2">
                        <button
                          onClick={() => setEditingId(config.id)}
                          className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteConfig(config.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  )}
            </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Delete Project */}
      {selectedProject ? (
        <div className="bg-white rounded-xl border border-red-200 shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b border-red-100 bg-gradient-to-r from-red-50 to-white">
            <div className="flex items-center space-x-3">
              <ExclamationTriangleIcon className="h-6 w-6 text-red-500" />
              <h2 className="text-xl font-semibold text-gray-900">Delete Project</h2>
            </div>
          </div>
          <div className="p-8">
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                This action cannot be undone. Type <span className="font-semibold text-gray-900">{selectedProject.name}</span> to confirm.
              </p>
              <div>
                <input
                  id="project-name-input"
                  type="text"
                  value={projectNameInput}
                  onChange={(e) => setProjectNameInput(e.target.value)}
                  placeholder="Enter project name"
                  className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 transition-colors bg-white ${
                    projectNameInput && !projectNameMatches
                      ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                      : projectNameMatches
                      ? 'border-green-300 focus:ring-green-500 focus:border-green-500'
                      : 'border-gray-300 focus:ring-red-500 focus:border-red-500'
                  }`}
                />
                {projectNameInput && !projectNameMatches && (
                  <p className="mt-1 text-xs text-red-600">Name does not match</p>
                )}
              </div>
              <button
                onClick={() => {
                  if (projectNameMatches) {
                    setShowDeleteDialog(true)
                  }
                }}
                disabled={!projectNameMatches || isDeleting}
                className="inline-flex items-center px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <TrashIcon className="h-5 w-5 mr-2" />
                Delete Project
              </button>
            </div>
          </div>
        </div>
      ) : (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center space-x-3">
              <ExclamationTriangleIcon className="h-6 w-6 text-gray-400" />
              <h2 className="text-xl font-semibold text-gray-900">Delete Project</h2>
            </div>
          </div>
          <div className="p-8">
            <p className="text-sm text-gray-500">No project selected</p>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => {
                if (!isDeleting) {
                  setShowDeleteDialog(false)
                  setProjectNameInput('')
                }
              }}
            />

            {/* Dialog panel */}
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                    <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left flex-1">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Delete this project?
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        This will permanently delete <span className="font-semibold text-gray-900">{selectedProject?.name}</span> and all its data. This cannot be undone.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={handleDeleteProject}
                  disabled={isDeleting}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteDialog(false)
                    setProjectNameInput('')
                  }}
                  disabled={isDeleting}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}
