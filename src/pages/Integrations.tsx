import { useState, useEffect, useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import {
  CheckCircleIcon,
  XMarkIcon,
  XCircleIcon,
  PuzzlePieceIcon,
  LinkIcon,
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'
import { useProject } from '../contexts/ProjectContext'

type ConnectionType = 'oauth' | 'api_key' | 'username'

interface Integration {
  id: string // Integration key (e.g., "stripe", "slack")
  dbId: number // Database ID for API calls
  name: string
  description: string
  category: string
  icon: React.ComponentType<{ className?: string }>
  connected: boolean
  color: string
  connectionType: ConnectionType
  apiKeyLabel?: string // e.g., "API Key", "Access Token", "Username"
}

interface ApiIntegration {
  id: number
  key: string
  title: string
  status: string
  description: string
  category?: string
  type?: ConnectionType
  apiKeyLabel?: string
}

// Standard icon and color for all integrations
const StandardIcon = PuzzlePieceIcon
const standardColor = 'bg-primary-500'

import { toastStyles, API_BASE_URL } from '../utils/constants'

export default function Integrations() {
  const { getAccessTokenSilently } = useAuth0()
  const { selectedProject } = useProject()
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isConnecting, setIsConnecting] = useState<string | null>(null)
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({})
  const [showApiKeyInput, setShowApiKeyInput] = useState<Record<string, boolean>>({})

  const getAccessToken = useCallback(async () => {
    return await getAccessTokenSilently({
      authorizationParams: {
        audience: import.meta.env.VITE_AUTH0_AUDIENCE,
        scope: 'openid profile email',
      },
    })
  }, [getAccessTokenSilently])

  const updateIntegrationStatus = useCallback(
    (integrationId: string, connected: boolean) => {
      setIntegrations((prev) =>
        prev.map((int) => (int.id === integrationId ? { ...int, connected } : int))
      )
    },
    []
  )

  const closeApiKeyInput = useCallback((integrationId: string) => {
    setShowApiKeyInput((prev) => ({ ...prev, [integrationId]: false }))
    setApiKeys((prev) => {
      const newKeys = { ...prev }
      delete newKeys[integrationId]
      return newKeys
    })
  }, [])

  const ApiKeyInputForm = ({
    integration,
    isLoading,
    onSubmit,
  }: {
    integration: Integration
    isLoading: boolean
    onSubmit: () => void
  }) => (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
      className="flex flex-col md:flex-row items-stretch md:items-center gap-2 md:space-x-2 md:gap-0 w-full md:w-auto"
    >
      <input
        type={integration.connectionType === 'username' ? 'text' : 'password'}
        placeholder={`Enter your ${integration.apiKeyLabel || 'credentials'}`}
        value={apiKeys[integration.id] || ''}
        onChange={(e) =>
          setApiKeys((prev) => ({
            ...prev,
            [integration.id]: e.target.value,
          }))
        }
        className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent w-full md:w-64 flex-1"
        autoFocus
        disabled={isLoading}
      />
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={isLoading || !apiKeys[integration.id]?.trim()}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium flex-1 md:flex-none"
        >
          {isLoading ? (integration.connected ? 'Updating...' : 'Connecting...') : (integration.connected ? 'Update' : 'Connect')}
        </button>
        <button
          type="button"
          onClick={() => closeApiKeyInput(integration.id)}
          className="p-2 bg-transparent text-gray-400 hover:text-gray-600 flex-shrink-0"
          disabled={isLoading}
        >
          <XMarkIcon className="h-4 w-4" />
        </button>
      </div>
    </form>
  )

  const fetchIntegrations = useCallback(async () => {
    if (!selectedProject?.id) {
      setIntegrations([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    try {
      const accessToken = await getAccessToken()

      const response = await fetch(
        `${API_BASE_URL}/api/projects/${selectedProject.id}/integrations`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error('Failed to fetch integrations')
      }

      const apiIntegrations: ApiIntegration[] = await response.json()

      // Transform API response to Integration format
      const transformedIntegrations: Integration[] = apiIntegrations
        .map((apiIntegration) => {
          // Always derive metadata key from title (not from API key field)
          // The API key field stores the actual credential, not the integration identifier
          // Handle variations: "GitHub" -> "github", "Google Calendar" -> "google-calendar"
          const metadataKey = apiIntegration.title
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '')
          
          // Get metadata from API response (category, type, apiKeyLabel)
          // Icon and color are now standardized in frontend, not from DB
          const category = apiIntegration.category
          const connectionType = apiIntegration.type
          const apiKeyLabel = apiIntegration.apiKeyLabel

          // Validate required fields
          if (!category || !connectionType) {
            console.warn(`Missing required metadata for integration: ${apiIntegration.title} (derived key: ${metadataKey})`, {
              category,
              connectionType,
            })
            // Skip integrations with missing required metadata
            return null
          }

          // Use standard icon and color for all integrations
          const IconComponent = StandardIcon
          const color = standardColor

          // Map status: "connected" = connected, others = not connected
          const connected = apiIntegration.status === 'connected'

          return {
            id: metadataKey,
            dbId: apiIntegration.id,
            name: apiIntegration.title,
            description: apiIntegration.description,
            category,
            icon: IconComponent as React.ComponentType<{ className?: string }>,
            connected,
            color,
            connectionType,
            ...(apiKeyLabel && { apiKeyLabel }),
          } as Integration
        })
        .filter((integration): integration is Integration => integration !== null)

      setIntegrations(transformedIntegrations)
    } catch (error) {
      console.error('Error fetching integrations:', error)
      setIntegrations([])
    } finally {
      setIsLoading(false)
    }
  }, [selectedProject, getAccessTokenSilently])

  useEffect(() => {
    fetchIntegrations()
  }, [fetchIntegrations])

  const handleConnect = async (integrationId: string) => {
    const integration = integrations.find((i) => i.id === integrationId)
    
    if (!integration || !selectedProject?.id) {
      return
    }
    
    // For API key/username integrations, check if key is provided
    if (integration.connectionType !== 'oauth') {
      if (!apiKeys[integrationId]?.trim()) {
        toast.error(`Please enter your ${integration.apiKeyLabel || 'credentials'}`, {
          duration: 5000,
          position: 'top-right',
          style: toastStyles,
          icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
        })
        return
      }
    }
    
    setIsConnecting(integrationId)
    
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const payload: { status: string; key?: string } = {
        status: 'connected',
      }

      // Include key if it's an API key/username integration
      if (integration.connectionType !== 'oauth' && apiKeys[integrationId]) {
        payload.key = apiKeys[integrationId]
      }

      const response = await fetch(
        `${API_BASE_URL}/api/projects/${selectedProject.id}/integrations/${integration.dbId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(payload),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || 'Failed to update integration')
      }

      await response.json() // Consume response

      updateIntegrationStatus(integrationId, true)
      
      setIsConnecting(null)
      setShowApiKeyInput((prev) => ({ ...prev, [integrationId]: false }))
      setApiKeys((prev) => {
        const newKeys = { ...prev }
        delete newKeys[integrationId]
        return newKeys
      })
      
      const wasConnected = integration.connected
      
      toast.success(
        wasConnected ? `${integration.name} updated!` : `${integration.name} connected!`,
        {
          duration: 5000,
          position: 'top-right',
          style: toastStyles,
          icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
        }
      )
    } catch (error) {
      console.error('Error connecting integration:', error)
      setIsConnecting(null)
      toast.error(`Failed to connect ${integration.name}. Please try again.`, {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
    }
  }

  const handleDisconnect = async (integrationId: string) => {
    if (!confirm('Are you sure you want to disconnect this integration?')) {
      return
    }

    const integration = integrations.find((i) => i.id === integrationId)
    
    if (!integration || !selectedProject?.id) {
      return
    }

    setIsConnecting(integrationId)
    
    try {
      const accessToken = await getAccessToken()

      const response = await fetch(
        `${API_BASE_URL}/api/projects/${selectedProject.id}/integrations/${integration.dbId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            status: 'not_connected',
          }),
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || 'Failed to disconnect integration')
      }

      await response.json() // Consume response
      updateIntegrationStatus(integrationId, false)
    setIsConnecting(null)
      
      toast.success(`${integration.name} disconnected`, {
      duration: 5000,
      position: 'top-right',
        style: toastStyles,
      icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
    })
    } catch (error) {
      console.error('Error disconnecting integration:', error)
      setIsConnecting(null)
      toast.error(`Failed to disconnect ${integration.name}. Please try again.`, {
        duration: 5000,
        position: 'top-right',
        style: toastStyles,
        icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
      })
    }
  }

  // Group integrations by category
  const integrationsByCategory = integrations.reduce((acc, integration) => {
    if (!acc[integration.category]) {
      acc[integration.category] = []
    }
    acc[integration.category].push(integration)
    return acc
  }, {} as Record<string, Integration[]>)

  const pageHeader = (
      <div>
        <h1 className="text-xl md:text-2xl font-semibold text-gray-900">Integrations</h1>
        <p className="mt-1 text-sm text-gray-500 hidden md:block">
          Connect third-party tools and services required for your app
        </p>
      </div>
  )

  if (isLoading) {
    return (
      <div className="space-y-4 md:space-y-6">
        {pageHeader}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <p className="text-sm text-gray-500">Loading integrations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {pageHeader}

      {integrations.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 md:p-6">
          <p className="text-sm text-gray-500">No integrations available for this project.</p>
        </div>
      ) : (
        <>
      {/* Integrations by Category */}
      {Object.entries(integrationsByCategory).map(([category, categoryIntegrations]) => (
        <div key={category} className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-4 md:p-6 border-b border-gray-200">
          <h2 className="text-base md:text-lg font-semibold text-gray-900">{category}</h2>
        </div>
          <div className="divide-y divide-gray-200">
            {categoryIntegrations.map((integration) => {
              const Icon = integration.icon || StandardIcon
              const isLoading = isConnecting === integration.id

              return (
                <div
                  key={integration.id}
                  className="p-4 md:p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex flex-col md:flex-row items-start justify-between gap-4">
                    <div className="flex items-start space-x-3 md:space-x-4 flex-1 w-full md:w-auto">
                      <div
                        className={`${integration.color} p-2.5 md:p-3 rounded-lg flex-shrink-0`}
                      >
                        <Icon className="h-5 w-5 md:h-6 md:w-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 sm:space-x-2">
                          <h3 className="text-sm md:text-base font-semibold text-gray-900">
                            {integration.name}
                          </h3>
                          {integration.connected && (
                            <div className="flex items-center space-x-1">
                              <CheckCircleIcon className="h-4 w-4 md:h-5 md:w-5 text-green-500" />
                              <span className="text-xs text-green-600 font-medium">Connected</span>
                            </div>
                          )}
                        </div>
                        <p className="text-xs md:text-sm text-gray-500 mt-1">{integration.description}</p>
                      </div>
                    </div>
                    <div className="w-full md:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:space-x-2 sm:gap-0 flex-shrink-0">
                      {integration.connected ? (
                        integration.connectionType === 'oauth' ? (
                          <>
                            <button
                              onClick={() => handleConnect(integration.id)}
                              disabled={isLoading}
                              className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium min-h-[44px] w-full sm:w-auto"
                            >
                              <LinkIcon className="h-4 w-4" />
                              <span>{isLoading ? 'Updating...' : 'Update'}</span>
                            </button>
                            <button
                              onClick={() => handleDisconnect(integration.id)}
                              disabled={isLoading}
                              className="flex items-center justify-center space-x-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium w-full sm:w-auto"
                            >
                              <XMarkIcon className="h-4 w-4" />
                              <span>{isLoading ? 'Disconnecting...' : 'Disconnect'}</span>
                            </button>
                          </>
                        ) : showApiKeyInput[integration.id] ? (
                          <ApiKeyInputForm
                            integration={integration}
                            isLoading={isLoading}
                            onSubmit={() => handleConnect(integration.id)}
                          />
                        ) : (
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:space-x-2 sm:gap-0 w-full sm:w-auto">
                            <button
                              onClick={() => setShowApiKeyInput((prev) => ({ ...prev, [integration.id]: true }))}
                              className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium min-h-[44px] w-full sm:w-auto"
                            >
                              <span>Update {integration.apiKeyLabel || 'Credentials'}</span>
                            </button>
                            <button
                              onClick={() => handleDisconnect(integration.id)}
                              disabled={isLoading}
                              className="flex items-center justify-center space-x-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium w-full sm:w-auto"
                            >
                              <XMarkIcon className="h-4 w-4" />
                              <span>{isLoading ? 'Disconnecting...' : 'Disconnect'}</span>
                            </button>
                          </div>
                        )
                      ) : integration.connectionType === 'oauth' ? (
                        <button
                          onClick={() => handleConnect(integration.id)}
                          disabled={isLoading}
                          className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium min-h-[44px] w-full sm:w-auto"
                        >
                          <LinkIcon className="h-4 w-4" />
                          <span>{isLoading ? 'Connecting...' : 'Connect'}</span>
                        </button>
                      ) : showApiKeyInput[integration.id] ? (
                        <ApiKeyInputForm
                          integration={integration}
                          isLoading={isLoading}
                          onSubmit={() => handleConnect(integration.id)}
                        />
                      ) : (
                        <button
                          onClick={() => setShowApiKeyInput((prev) => ({ ...prev, [integration.id]: true }))}
                          className="flex items-center justify-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium w-full sm:w-auto min-h-[44px]"
                        >
                          <LinkIcon className="h-4 w-4" />
                          <span>Connect</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
        </>
      )}
    </div>
  )
}
