import { useState } from 'react'
import {
  BellIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  KeyIcon,
  LockClosedIcon,
  ClockIcon,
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
  push: {
    enabled: boolean
    releases: boolean
    tasks: boolean
    monitoring: boolean
  }
  inApp: {
    enabled: boolean
    releases: boolean
    tasks: boolean
    monitoring: boolean
  }
}

interface AppConfiguration {
  domain: string
  apiKey: string
  webhookUrl: string
  environment: 'production' | 'staging' | 'development'
}

interface SecurityPreferences {
  twoFactorAuth: boolean
  sessionTimeout: number // minutes
  apiAccess: boolean
  ipWhitelist: string[]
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
    push: {
      enabled: true,
      releases: true,
      tasks: false,
      monitoring: true,
    },
    inApp: {
      enabled: true,
      releases: true,
      tasks: true,
      monitoring: true,
    },
  })

  const [appConfig, setAppConfig] = useState<AppConfiguration>({
    domain: 'app.lively.com',
    apiKey: 'lv_live_••••••••••••••••••••••••••••••••',
    webhookUrl: 'https://api.lively.com/webhooks',
    environment: 'production',
  })

  const [security, setSecurity] = useState<SecurityPreferences>({
    twoFactorAuth: false,
    sessionTimeout: 60,
    apiAccess: true,
    ipWhitelist: [],
  })

  const [isSaving, setIsSaving] = useState(false)
  const [showApiKey, setShowApiKey] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsSaving(false)
    toast.success('Settings saved successfully')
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
          Manage your preferences and configuration
        </p>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center space-x-3">
            <BellIcon className="h-6 w-6 text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900">Notification Preferences</h2>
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
                    <h3 className="text-sm font-semibold text-gray-900">Email Notifications</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Receive updates via email</p>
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
                    <span className="text-sm text-gray-700">Releases</span>
                    <ToggleSwitch
                      enabled={notifications.email.releases}
                      onChange={() => toggleNotification('email', 'releases')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Tasks</span>
                    <ToggleSwitch
                      enabled={notifications.email.tasks}
                      onChange={() => toggleNotification('email', 'tasks')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Monitoring</span>
                    <ToggleSwitch
                      enabled={notifications.email.monitoring}
                      onChange={() => toggleNotification('email', 'monitoring')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Billing</span>
                    <ToggleSwitch
                      enabled={notifications.email.billing}
                      onChange={() => toggleNotification('email', 'billing')}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Push Notifications */}
            <div className="pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <DevicePhoneMobileIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">Push Notifications</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Browser and mobile push notifications</p>
                  </div>
                </div>
                <ToggleSwitch
                  enabled={notifications.push.enabled}
                  onChange={() => toggleNotification('push')}
                />
              </div>
              {notifications.push.enabled && (
                <div className="ml-8 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Releases</span>
                    <ToggleSwitch
                      enabled={notifications.push.releases}
                      onChange={() => toggleNotification('push', 'releases')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Tasks</span>
                    <ToggleSwitch
                      enabled={notifications.push.tasks}
                      onChange={() => toggleNotification('push', 'tasks')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Monitoring</span>
                    <ToggleSwitch
                      enabled={notifications.push.monitoring}
                      onChange={() => toggleNotification('push', 'monitoring')}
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
                    <h3 className="text-sm font-semibold text-gray-900">In-App Notifications</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Notifications within the app</p>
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
                    <span className="text-sm text-gray-700">Releases</span>
                    <ToggleSwitch
                      enabled={notifications.inApp.releases}
                      onChange={() => toggleNotification('inApp', 'releases')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Tasks</span>
                    <ToggleSwitch
                      enabled={notifications.inApp.tasks}
                      onChange={() => toggleNotification('inApp', 'tasks')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Monitoring</span>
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

      {/* Website / App Configuration */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center space-x-3">
            <GlobeAltIcon className="h-6 w-6 text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900">Website / App Configuration</h2>
          </div>
        </div>
        <div className="p-8">
          <div className="space-y-6">
            <div>
              <label htmlFor="domain" className="block text-sm font-semibold text-gray-700 mb-2">
                Domain
              </label>
              <input
                type="text"
                id="domain"
                value={appConfig.domain}
                onChange={(e) => setAppConfig((prev) => ({ ...prev, domain: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
              />
            </div>

            <div>
              <label htmlFor="apiKey" className="block text-sm font-semibold text-gray-700 mb-2">
                API Key
              </label>
              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  id="apiKey"
                  value={appConfig.apiKey}
                  readOnly
                  className="w-full px-4 py-2.5 pr-20 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-gray-50 font-mono"
                />
                <button
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 text-xs text-primary-600 hover:text-primary-700 font-medium"
                >
                  {showApiKey ? 'Hide' : 'Show'}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-1.5">Use this key to authenticate API requests</p>
            </div>

            <div>
              <label htmlFor="webhookUrl" className="block text-sm font-semibold text-gray-700 mb-2">
                Webhook URL
              </label>
              <input
                type="url"
                id="webhookUrl"
                value={appConfig.webhookUrl}
                onChange={(e) => setAppConfig((prev) => ({ ...prev, webhookUrl: e.target.value }))}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
              />
              <p className="text-xs text-gray-500 mt-1.5">URL to receive webhook events</p>
            </div>

            <div>
              <label htmlFor="environment" className="block text-sm font-semibold text-gray-700 mb-2">
                Environment
              </label>
              <select
                id="environment"
                value={appConfig.environment}
                onChange={(e) =>
                  setAppConfig((prev) => ({
                    ...prev,
                    environment: e.target.value as AppConfiguration['environment'],
                  }))
                }
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
              >
                <option value="production">Production</option>
                <option value="staging">Staging</option>
                <option value="development">Development</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Security & Permissions */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <div className="flex items-center space-x-3">
            <ShieldCheckIcon className="h-6 w-6 text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900">Security & Permissions</h2>
          </div>
        </div>
        <div className="p-8">
          <div className="space-y-6">
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <KeyIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Two-Factor Authentication</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Add an extra layer of security to your account</p>
                </div>
              </div>
              <ToggleSwitch
                enabled={security.twoFactorAuth}
                onChange={() => toggleSecurity('twoFactorAuth')}
              />
            </div>

            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <ClockIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Session Timeout</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Automatically log out after inactivity</p>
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

            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <LockClosedIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">API Access</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Allow API access to your account</p>
                </div>
              </div>
              <ToggleSwitch
                enabled={security.apiAccess}
                onChange={() => toggleSecurity('apiAccess')}
              />
            </div>

            <div className="pt-3">
              <label htmlFor="ipWhitelist" className="block text-sm font-semibold text-gray-700 mb-2">
                IP Whitelist
              </label>
              <textarea
                id="ipWhitelist"
                rows={3}
                value={security.ipWhitelist.join('\n')}
                onChange={(e) =>
                  setSecurity((prev) => ({
                    ...prev,
                    ipWhitelist: e.target.value.split('\n').filter((ip) => ip.trim()),
                  }))
                }
                placeholder="192.168.1.1&#10;10.0.0.1"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white resize-none font-mono"
              />
              <p className="text-xs text-gray-500 mt-1.5">One IP address per line. Leave empty to allow all IPs.</p>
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
