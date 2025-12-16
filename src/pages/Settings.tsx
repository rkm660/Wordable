import { useState, useEffect, useCallback } from 'react'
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
import type { Project } from '../contexts/ProjectContext'
import { API_BASE_URL } from '../utils/constants'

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

interface EmailPreferences {
  projectUpdates: boolean
  taskUpdates: boolean
  chatMessages: boolean
  releaseUpdates: boolean
  billingUpdates: boolean
}

interface ConfigEntry {
  id: number
  key: string
  value: string
}

interface ApiConfiguration {
  id: number
  setting_name: string
  setting_value: string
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
    requirements: '',
  })
  const [isUpdatingProject, setIsUpdatingProject] = useState(false)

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

  const [emailPreferences, setEmailPreferences] = useState<EmailPreferences>({
    projectUpdates: true,
    taskUpdates: true,
    chatMessages: true,
    releaseUpdates: true,
    billingUpdates: true,
  })
  const [emailPreferencesLoading, setEmailPreferencesLoading] = useState(false)
  const [emailPreferencesSaving, setEmailPreferencesSaving] = useState<string | null>(null)

  const [configs, setConfigs] = useState<ConfigEntry[]>([])
  const [configsLoading, setConfigsLoading] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Convert setting name to all uppercase
  const capitalizeSettingName = (name: string): string => {
    return name.trim().toUpperCase()
  }

  // Filter to allow only alphanumeric characters, spaces, and underscores
  const filterAlphanumeric = (value: string): string => {
    return value.replace(/[^a-zA-Z0-9\s_]/g, '')
  }

  // Validate that key contains only alphanumeric characters, spaces, and underscores
  const isValidKey = (key: string): boolean => {
    return /^[a-zA-Z0-9\s_]+$/.test(key.trim())
  }

  // Check if project name matches exactly
  const projectNameMatches = selectedProject ? projectNameInput.trim() === selectedProject.name : false

  // Initialize project edit form when selectedProject changes
  useEffect(() => {
    if (selectedProject) {
      setProjectEditForm({
        name: selectedProject.name || '',
        description: selectedProject.description || '',
        requirements: selectedProject.requirements || '',
      })
    }
  }, [selectedProject])

  // Fetch configurations
  const fetchConfigurations = useCallback(async () => {
    if (!selectedProject?.id) {
      setConfigs([])
      setConfigsLoading(false)
      return
    }

    setConfigsLoading(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(
        `${API_BASE_URL}/api/projects/${selectedProject.id}/configurations`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error('Failed to fetch configurations')
      }

      const apiConfigs: ApiConfiguration[] = await response.json()

      // Transform API response to ConfigEntry format
      const transformedConfigs: ConfigEntry[] = apiConfigs.map((config) => ({
        id: config.id,
        key: config.setting_name,
        value: config.setting_value,
      }))

      setConfigs(transformedConfigs)
    } catch (error) {
      console.error('Error fetching configurations:', error)
      setConfigs([])
    } finally {
      setConfigsLoading(false)
    }
  }, [selectedProject?.id, getAccessTokenSilently])

  useEffect(() => {
    fetchConfigurations()
  }, [fetchConfigurations])

  // Fetch email preferences
  const fetchEmailPreferences = useCallback(async () => {
    if (!selectedProject?.id) {
      setEmailPreferences({
        projectUpdates: true,
        taskUpdates: true,
        chatMessages: true,
        releaseUpdates: true,
        billingUpdates: true,
      })
      return
    }

    setEmailPreferencesLoading(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(
        `${API_BASE_URL}/api/projects/${selectedProject.id}/email-preferences`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      )

      if (!response.ok) {
        if (response.status === 404) {
          // No preferences exist yet, use defaults
          setEmailPreferences({
            projectUpdates: true,
            taskUpdates: true,
            chatMessages: true,
            releaseUpdates: true,
            billingUpdates: true,
          })
          return
        }
        throw new Error('Failed to fetch email preferences')
      }

      const data = await response.json()

      if (data) {
        // Map API field names to component state
        setEmailPreferences({
          projectUpdates: data.project_updates ?? true,
          taskUpdates: data.task_updates ?? true,
          chatMessages: data.new_chats ?? true,
          releaseUpdates: data.release_updates ?? true,
          billingUpdates: data.billing_updates ?? true,
        })
      }
    } catch (error) {
      console.error('Error fetching email preferences:', error)
      // Keep default values on error
    } finally {
      setEmailPreferencesLoading(false)
    }
  }, [selectedProject?.id, getAccessTokenSilently])

  useEffect(() => {
    fetchEmailPreferences()
  }, [fetchEmailPreferences])

  // Handle project update
  const handleUpdateProject = async () => {
    if (!selectedProject) return

    // Build update payload with only changed fields
    const updatePayload: { name?: string; description?: string; requirements?: string } = {}
    
    // Only include fields that have changed
    if (projectEditForm.name !== selectedProject.name) {
      updatePayload.name = projectEditForm.name
    }
    
    if (projectEditForm.description !== (selectedProject.description || '')) {
      updatePayload.description = projectEditForm.description
    }
    
    if (projectEditForm.requirements !== (selectedProject.requirements || '')) {
      updatePayload.requirements = projectEditForm.requirements
    }

    // Validate that at least one field is provided
    if (Object.keys(updatePayload).length === 0) {
      toast.error('No changes to save', {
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

    setIsUpdatingProject(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatePayload),
      })

      const data = await response.json()

      if (!response.ok) {
        const errorMessage = data.detail || 'Failed to update project. Please try again.'
        throw new Error(errorMessage)
      }

      if (data.success) {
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
      toast.error('Failed to delete project. Please try again.', {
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
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))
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
    } catch (error) {
      console.error('Error saving settings:', error)
      toast.error('Failed to save settings. Please try again.', {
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
      setIsSaving(false)
    }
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

  const toggleEmailPreference = async (preference: keyof EmailPreferences) => {
    if (!selectedProject?.id) return

    // Optimistically update UI
    const newValue = !emailPreferences[preference]
    setEmailPreferences((prev) => ({
      ...prev,
      [preference]: newValue,
    }))

    // Map component state keys to API field names
    const apiFieldMap: Record<keyof EmailPreferences, string> = {
      projectUpdates: 'project_updates',
      taskUpdates: 'task_updates',
      chatMessages: 'new_chats',
      releaseUpdates: 'release_updates',
      billingUpdates: 'billing_updates',
    }

    const apiFieldName = apiFieldMap[preference]
    setEmailPreferencesSaving(apiFieldName)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(
        `${API_BASE_URL}/api/projects/${selectedProject.id}/email-preferences`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            preference_name: apiFieldName,
            value: newValue,
          }),
        }
      )

      if (!response.ok) {
        throw new Error('Failed to update email preference')
      }

      const data = await response.json()

      // Update state with response from API
      if (data) {
        setEmailPreferences({
          projectUpdates: data.project_updates ?? emailPreferences.projectUpdates,
          taskUpdates: data.task_updates ?? emailPreferences.taskUpdates,
          chatMessages: data.new_chats ?? emailPreferences.chatMessages,
          releaseUpdates: data.release_updates ?? emailPreferences.releaseUpdates,
          billingUpdates: data.billing_updates ?? emailPreferences.billingUpdates,
        })
      }

      toast.success('Email preference updated', {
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
      console.error('Error updating email preference:', error)
      
      // Revert optimistic update on error
      setEmailPreferences((prev) => ({
        ...prev,
        [preference]: !newValue,
      }))

      toast.error('Failed to update email preference. Please try again.', {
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
    } finally {
      setEmailPreferencesSaving(null)
    }
  }

  const handleAddConfig = async () => {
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

    if (!isValidKey(newKey)) {
      toast.error('Setting name can only contain letters, numbers, spaces, and underscores', {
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

    if (!selectedProject?.id) {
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

    setIsSaving(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(
        `${API_BASE_URL}/api/projects/${selectedProject.id}/configurations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            setting_name: capitalizeSettingName(newKey),
            setting_value: newValue.trim(),
          }),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || 'Failed to add configuration')
      }

      const newConfig: ApiConfiguration = await response.json()
      const capitalizedName = capitalizeSettingName(newKey)

      // Add to local state
      setConfigs([
        ...configs,
        {
          id: newConfig.id,
          key: newConfig.setting_name || capitalizedName,
          value: newConfig.setting_value,
        },
      ])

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
    } catch (error) {
      console.error('Error adding configuration:', error)
      toast.error('Failed to add configuration. Please try again.', {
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
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteConfig = async (id: number) => {
    if (!selectedProject?.id) {
      return
    }

    const config = configs.find(c => c.id === id)
    if (!config) {
      return
    }

    setIsSaving(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(
        `${API_BASE_URL}/api/projects/${selectedProject.id}/configurations/${id}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || errorData.message || 'Failed to delete configuration')
      }

      await response.json() // Consume response

      // Remove from local state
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
    } catch (error) {
      console.error('Error deleting configuration:', error)
      toast.error('Failed to delete configuration. Please try again.', {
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
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpdateConfig = async (id: number, key: string, value: string) => {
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

    if (!isValidKey(key)) {
      toast.error('Setting name can only contain letters, numbers, spaces, and underscores', {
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

    if (!selectedProject?.id) {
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

    setIsSaving(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(
        `${API_BASE_URL}/api/projects/${selectedProject.id}/configurations`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            setting_name: capitalizeSettingName(key),
            setting_value: value.trim(),
          }),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || 'Failed to update configuration')
      }

      const updatedConfig: ApiConfiguration = await response.json()
      const capitalizedName = capitalizeSettingName(key)

      // Update local state
    setConfigs(configs.map(c => 
        c.id === id 
          ? { id: updatedConfig.id, key: updatedConfig.setting_name || capitalizedName, value: updatedConfig.setting_value }
          : c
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
    } catch (error) {
      console.error('Error updating configuration:', error)
      toast.error('Failed to update configuration. Please try again.', {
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
    } finally {
      setIsSaving(false)
    }
  }

  const ToggleSwitch = ({
    enabled,
    onChange,
    disabled = false,
  }: {
    enabled: boolean
    onChange: () => void
    disabled?: boolean
  }) => (
    <button
      onClick={onChange}
      disabled={disabled}
      className={`relative inline-flex h-7 w-14 items-center rounded-full px-1 transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
        enabled ? 'bg-emerald-500' : 'bg-gray-200'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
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
        <p className="mt-1 text-sm text-gray-500 hidden md:block">
          Manage project settings, notifications, and app configuration
        </p>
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

              {/* Project Requirements */}
              <div>
                <label htmlFor="project-requirements" className="block text-sm font-medium text-gray-700 mb-2">
                  Requirements
                </label>
                <textarea
                  id="project-requirements"
                  rows={6}
                  value={projectEditForm.requirements}
                  onChange={(e) => setProjectEditForm(prev => ({ ...prev, requirements: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  placeholder="Enter project requirements"
                    />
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

      {/* Project Configuration */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
              <KeyIcon className="h-6 w-6 text-gray-400" />
              <h2 className="text-xl font-semibold text-gray-900">Project Configuration</h2>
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
                      onChange={(e) => setNewKey(filterAlphanumeric(e.target.value))}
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
            {configsLoading ? (
              <div className="py-12 text-center">
                <p className="text-sm text-gray-500">Loading configurations...</p>
              </div>
            ) : configs.length === 0 ? (
              <div className="py-12 text-center">
                <KeyIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-4 text-sm font-medium text-gray-900">No configuration entries</h3>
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
                            const filteredValue = filterAlphanumeric(e.target.value)
                            setConfigs(configs.map(c => 
                              c.id === config.id ? { ...c, key: filteredValue } : c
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
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-3">
                          <span className="text-sm font-medium text-gray-900">{config.key}</span>
                          <span className="text-sm text-gray-500">{config.value}</span>
                        </div>
                        </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <button
                          onClick={() => setEditingId(config.id)}
                          className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteConfig(config.id)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <TrashIcon className="h-4 w-4" />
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

      {/* Notification Preferences - Hidden for now */}
      {false && (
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
      )}

      {/* Email Preferences */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center space-x-3">
            <EnvelopeIcon className="h-6 w-6 text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900">Email Preferences</h2>
          </div>
        </div>
        <div className="p-8">
          {emailPreferencesLoading ? (
            <div className="py-12 text-center">
              <p className="text-sm text-gray-500">Loading email preferences...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <span className="text-sm font-medium text-gray-900">Project updates</span>
                <ToggleSwitch
                  enabled={emailPreferences.projectUpdates}
                  onChange={() => toggleEmailPreference('projectUpdates')}
                  disabled={emailPreferencesSaving === 'project_updates'}
                />
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <span className="text-sm font-medium text-gray-900">Task updates</span>
                <ToggleSwitch
                  enabled={emailPreferences.taskUpdates}
                  onChange={() => toggleEmailPreference('taskUpdates')}
                  disabled={emailPreferencesSaving === 'task_updates'}
                />
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <span className="text-sm font-medium text-gray-900">Chat messages</span>
                <ToggleSwitch
                  enabled={emailPreferences.chatMessages}
                  onChange={() => toggleEmailPreference('chatMessages')}
                  disabled={emailPreferencesSaving === 'new_chats'}
                />
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                <span className="text-sm font-medium text-gray-900">Release updates</span>
                <ToggleSwitch
                  enabled={emailPreferences.releaseUpdates}
                  onChange={() => toggleEmailPreference('releaseUpdates')}
                  disabled={emailPreferencesSaving === 'release_updates'}
                />
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-sm font-medium text-gray-900">Billing updates</span>
                <ToggleSwitch
                  enabled={emailPreferences.billingUpdates}
                  onChange={() => toggleEmailPreference('billingUpdates')}
                  disabled={emailPreferencesSaving === 'billing_updates'}
                />
              </div>
            </div>
          )}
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
