import { useState } from 'react'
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

// Mock integrations data
const mockIntegrations: Integration[] = [
  {
    id: 'stripe',
    name: 'Stripe',
    description: 'Accept payments and manage subscriptions',
    category: 'Payments',
    icon: CreditCardIcon,
    connected: true,
    color: 'bg-indigo-500',
    connectionType: 'oauth',
  },
  {
    id: 'auth0',
    name: 'Auth0',
    description: 'Secure user login and authentication',
    category: 'Security',
    icon: ShieldCheckIcon,
    connected: true,
    color: 'bg-green-500',
    connectionType: 'oauth',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'AI-powered features and smart automation',
    category: 'AI & Automation',
    icon: SparklesIcon,
    connected: false,
    color: 'bg-emerald-500',
    connectionType: 'api_key',
    apiKeyLabel: 'API Key',
  },
  {
    id: 'google-calendar',
    name: 'Google Calendar',
    description: 'Sync events and schedule meetings',
    category: 'Calendar',
    icon: CalendarIcon,
    connected: false,
    color: 'bg-blue-500',
    connectionType: 'oauth',
  },
  {
    id: 'sendgrid',
    name: 'SendGrid',
    description: 'Send transactional emails and notifications',
    category: 'Communication',
    icon: EnvelopeIcon,
    connected: true,
    color: 'bg-teal-500',
    connectionType: 'api_key',
    apiKeyLabel: 'API Key',
  },
  {
    id: 'twilio',
    name: 'Twilio',
    description: 'Send SMS messages and notifications',
    category: 'Communication',
    icon: ChatBubbleLeftRightIcon,
    connected: false,
    color: 'bg-red-500',
    connectionType: 'api_key',
    apiKeyLabel: 'Account SID',
  },
  {
    id: 'aws',
    name: 'AWS',
    description: 'Cloud storage and hosting services',
    category: 'Infrastructure',
    icon: CloudIcon,
    connected: true,
    color: 'bg-orange-500',
    connectionType: 'api_key',
    apiKeyLabel: 'Access Key',
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Get notifications in your Slack workspace',
    category: 'Communication',
    icon: ChatBubbleLeftRightIcon,
    connected: false,
    color: 'bg-purple-500',
    connectionType: 'oauth',
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Connect your code repository',
    category: 'Development',
    icon: LinkIcon,
    connected: false,
    color: 'bg-gray-800',
    connectionType: 'api_key',
    apiKeyLabel: 'Personal Access Token',
  },
  {
    id: 'jira',
    name: 'Jira',
    description: 'Track issues and project management',
    category: 'Development',
    icon: LinkIcon,
    connected: false,
    color: 'bg-blue-600',
    connectionType: 'username',
    apiKeyLabel: 'Username',
  },
]

export default function Integrations() {
  const [integrations, setIntegrations] = useState<Integration[]>(mockIntegrations)
  const [isConnecting, setIsConnecting] = useState<string | null>(null)
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({})
  const [showApiKeyInput, setShowApiKeyInput] = useState<Record<string, boolean>>({})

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Integrations</h1>
        <p className="mt-1 text-sm text-gray-500">
          Connect third-party tools and services required for your app
        </p>
      </div>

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
    </div>
  )
}
