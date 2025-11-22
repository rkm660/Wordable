import { useState, useEffect, useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import {
  CheckCircleIcon,
  XMarkIcon,
  LinkIcon,
  CreditCardIcon,
  CalendarIcon,
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  CloudIcon,
  ShieldCheckIcon,
  SparklesIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'
import { useProject } from '../contexts/ProjectContext'

type ConnectionType = 'oauth' | 'api_key' | 'username'

interface Integration {
  id: string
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
  key: string
  title: string
  status: string
  description: string
}

// Mapping for integration metadata (icon, color, connection type, etc.)
const integrationMetadata: Record<
  string,
  {
    category: string
    icon: React.ComponentType<{ className?: string }>
    color: string
    connectionType: ConnectionType
    apiKeyLabel?: string
  }
> = {
  stripe: {
    category: 'Payments',
    icon: CreditCardIcon,
    color: 'bg-indigo-500',
    connectionType: 'oauth',
  },
  auth0: {
    category: 'Security',
    icon: ShieldCheckIcon,
    color: 'bg-green-500',
    connectionType: 'oauth',
  },
  openai: {
    category: 'AI & Automation',
    icon: SparklesIcon,
    color: 'bg-emerald-500',
    connectionType: 'api_key',
    apiKeyLabel: 'API Key',
  },
  'google-calendar': {
    category: 'Calendar',
    icon: CalendarIcon,
    color: 'bg-blue-500',
    connectionType: 'oauth',
  },
  sendgrid: {
    category: 'Communication',
    icon: EnvelopeIcon,
    color: 'bg-teal-500',
    connectionType: 'api_key',
    apiKeyLabel: 'API Key',
  },
  twilio: {
    category: 'Communication',
    icon: ChatBubbleLeftRightIcon,
    color: 'bg-red-500',
    connectionType: 'api_key',
    apiKeyLabel: 'Account SID',
  },
  slack: {
    category: 'Communication',
    icon: ChatBubbleLeftRightIcon,
    color: 'bg-purple-500',
    connectionType: 'oauth',
  },
  aws: {
    category: 'Infrastructure',
    icon: CloudIcon,
    color: 'bg-orange-500',
    connectionType: 'api_key',
    apiKeyLabel: 'Access Key',
  },
  github: {
    category: 'Development',
    icon: LinkIcon,
    color: 'bg-gray-800',
    connectionType: 'api_key',
    apiKeyLabel: 'Personal Access Token',
  },
  jira: {
    category: 'Development',
    icon: LinkIcon,
    color: 'bg-blue-600',
    connectionType: 'username',
    apiKeyLabel: 'Username',
  },
}

export default function Integrations() {
  const { getAccessTokenSilently } = useAuth0()
  const { selectedProject } = useProject()
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isConnecting, setIsConnecting] = useState<string | null>(null)
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({})
  const [showApiKeyInput, setShowApiKeyInput] = useState<Record<string, boolean>>({})
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

  const fetchIntegrations = useCallback(async () => {
    if (!selectedProject?.id) {
      setIntegrations([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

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
          // Derive key from title if key is empty
          const key = apiIntegration.key || apiIntegration.title.toLowerCase().replace(/\s+/g, '-')
          const metadata = integrationMetadata[key]
          if (!metadata) {
            // Skip integrations we don't have metadata for
            return null
          }

          // Map status: "connected" = connected, others = not connected
          const connected = apiIntegration.status === 'connected'

          return {
            id: key,
            name: apiIntegration.title,
            description: apiIntegration.description,
            category: metadata.category,
            icon: metadata.icon,
            connected,
            color: metadata.color,
            connectionType: metadata.connectionType,
            ...(metadata.apiKeyLabel && { apiKeyLabel: metadata.apiKeyLabel }),
          }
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
    
    // For API key/username integrations, check if key is provided
    if (integration?.connectionType !== 'oauth') {
      if (!apiKeys[integrationId]?.trim()) {
        toast.error(`Please enter your ${integration?.apiKeyLabel || 'credentials'}`, {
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
        return
      }
    }
    
    setIsConnecting(integrationId)
    
    try {
      // Simulate connection process - replace with actual API call when available
      await new Promise((resolve) => setTimeout(resolve, 2000))
      
      setIntegrations((prev) =>
        prev.map((integration) =>
          integration.id === integrationId
            ? { ...integration, connected: true }
            : integration
        )
      )
      
      setIsConnecting(null)
      setShowApiKeyInput((prev) => ({ ...prev, [integrationId]: false }))
      const wasConnected = integration?.connected
      
      // Only show success after successful connection
      toast.success(
        wasConnected
          ? `${integration?.name} updated!`
          : `${integration?.name} connected!`,
        {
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
        }
      )
    } catch (error) {
      console.error('Error connecting integration:', error)
      setIsConnecting(null)
      toast.error(`Failed to connect ${integration?.name}. Please try again.`, {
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
    }
  }

  const handleDisconnect = async (integrationId: string) => {
    if (!confirm('Are you sure you want to disconnect this integration?')) {
      return
    }

    setIsConnecting(integrationId)
    
    // Simulate disconnection process
    await new Promise((resolve) => setTimeout(resolve, 1000))
    
    setIntegrations((prev) =>
      prev.map((integration) =>
        integration.id === integrationId
          ? { ...integration, connected: false }
          : integration
      )
    )
    
    setIsConnecting(null)
    const integration = integrations.find((i) => i.id === integrationId)
    toast.success(`${integration?.name} disconnected`, {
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

  // Group integrations by category
  const integrationsByCategory = integrations.reduce((acc, integration) => {
    if (!acc[integration.category]) {
      acc[integration.category] = []
    }
    acc[integration.category].push(integration)
    return acc
  }, {} as Record<string, Integration[]>)

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Integrations</h1>
          <p className="mt-1 text-sm text-gray-500">
            Connect third-party tools and services required for your app
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <p className="text-sm text-gray-500">Loading integrations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Integrations</h1>
        <p className="mt-1 text-sm text-gray-500">
          Connect third-party tools and services required for your app
        </p>
      </div>

      {integrations.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
          <p className="text-sm text-gray-500">No integrations available for this project.</p>
        </div>
      ) : (
        <>
          {/* Integrations by Category */}
          {Object.entries(integrationsByCategory).map(([category, categoryIntegrations]) => (
        <div key={category} className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">{category}</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {categoryIntegrations.map((integration) => {
              const Icon = integration.icon
              const isLoading = isConnecting === integration.id

              return (
                <div
                  key={integration.id}
                  className="p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      <div
                        className={`${integration.color} p-3 rounded-lg flex-shrink-0`}
                      >
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h3 className="text-base font-semibold text-gray-900">
                            {integration.name}
                          </h3>
                          {integration.connected && (
                            <div className="flex items-center space-x-1">
                              <CheckCircleIcon className="h-5 w-5 text-green-500" />
                              <span className="text-xs text-green-600 font-medium">Connected</span>
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{integration.description}</p>
                      </div>
                    </div>
                    <div className="ml-4 flex items-center space-x-2">
                      {integration.connected ? (
                        integration.connectionType === 'oauth' ? (
                          <>
                            <button
                              onClick={() => handleConnect(integration.id)}
                              disabled={isLoading}
                              className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                            >
                              <LinkIcon className="h-4 w-4" />
                              <span>{isLoading ? 'Updating...' : 'Update'}</span>
                            </button>
                            <button
                              onClick={() => handleDisconnect(integration.id)}
                              disabled={isLoading}
                              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                            >
                              <XMarkIcon className="h-4 w-4" />
                              <span>{isLoading ? 'Disconnecting...' : 'Disconnect'}</span>
                            </button>
                          </>
                        ) : showApiKeyInput[integration.id] ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault()
                              handleConnect(integration.id)
                            }}
                            className="flex items-center space-x-2"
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
                              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent w-64"
                              autoFocus
                              disabled={isLoading}
                            />
                            <button
                              type="submit"
                              disabled={isLoading || !apiKeys[integration.id]?.trim()}
                              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                            >
                              {isLoading ? 'Updating...' : 'Update'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowApiKeyInput((prev) => ({ ...prev, [integration.id]: false }))
                                setApiKeys((prev) => {
                                  const newKeys = { ...prev }
                                  delete newKeys[integration.id]
                                  return newKeys
                                })
                              }}
                              className="p-2 text-gray-400 hover:text-gray-600"
                              disabled={isLoading}
                            >
                              <XMarkIcon className="h-4 w-4" />
                            </button>
                          </form>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => setShowApiKeyInput((prev) => ({ ...prev, [integration.id]: true }))}
                              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                            >
                              <span>Update {integration.apiKeyLabel || 'Credentials'}</span>
                            </button>
                            <button
                              onClick={() => handleDisconnect(integration.id)}
                              disabled={isLoading}
                              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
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
                          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                        >
                          <LinkIcon className="h-4 w-4" />
                          <span>{isLoading ? 'Connecting...' : 'Connect'}</span>
                        </button>
                      ) : showApiKeyInput[integration.id] ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            handleConnect(integration.id)
                          }}
                          className="flex items-center space-x-2"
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
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent w-64"
                            autoFocus
                            disabled={isLoading}
                          />
                          <button
                            type="submit"
                            disabled={isLoading || !apiKeys[integration.id]?.trim()}
                            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                          >
                            {isLoading ? 'Connecting...' : 'Connect'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowApiKeyInput((prev) => ({ ...prev, [integration.id]: false }))
                              setApiKeys((prev) => {
                                const newKeys = { ...prev }
                                delete newKeys[integration.id]
                                return newKeys
                              })
                            }}
                            className="p-2 text-gray-400 hover:text-gray-600"
                            disabled={isLoading}
                          >
                            <XMarkIcon className="h-4 w-4" />
                          </button>
                        </form>
                      ) : (
                        <button
                          onClick={() => setShowApiKeyInput((prev) => ({ ...prev, [integration.id]: true }))}
                          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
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
