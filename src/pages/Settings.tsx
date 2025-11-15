import { useState } from 'react'
import {
  BellIcon,
  ShieldCheckIcon,
  EnvelopeIcon,
  ClockIcon,
  CheckCircleIcon,
  PlusIcon,
  TrashIcon,
  XCircleIcon,
  KeyIcon,
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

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

interface SecurityPreferences {
  sessionTimeout: number // minutes
}

interface ConfigEntry {
  id: string
  key: string
  value: string
}

export default function Settings() {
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

  const [security, setSecurity] = useState<SecurityPreferences>({
    sessionTimeout: 60,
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
        return {
          ...prev,
          [category]: {
            ...prev[category],
            [subcategory]: !prev[category][subcategory],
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

  const toggleSecurity = (field: keyof SecurityPreferences) => {
    setSecurity((prev) => ({
      ...prev,
      [field]: typeof prev[field] === 'boolean' ? !prev[field] : prev[field],
    }))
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
          Manage your preferences and account security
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

      {/* Security & Privacy */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center space-x-3">
            <ShieldCheckIcon className="h-6 w-6 text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900">Security & Privacy</h2>
          </div>
        </div>
        <div className="p-8">
          <div className="space-y-6">
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center space-x-3">
                <ClockIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Auto Sign Out</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Automatically sign out after inactivity</p>
                </div>
              </div>
              <select
                value={security.sessionTimeout}
                onChange={(e) =>
                  setSecurity((prev) => ({
                    ...prev,
                    sessionTimeout: parseInt(e.target.value),
                  }))
                }
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={60}>1 hour</option>
                <option value={120}>2 hours</option>
                <option value={480}>8 hours</option>
                <option value={0}>Never</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-semibold shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}
