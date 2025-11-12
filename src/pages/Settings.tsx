import { useState } from 'react'
import {
  BellIcon,
  ShieldCheckIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  KeyIcon,
  ClockIcon,
  CheckCircleIcon,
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

interface SecurityPreferences {
  twoFactorAuth: boolean
  sessionTimeout: number // minutes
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

  const [security, setSecurity] = useState<SecurityPreferences>({
    twoFactorAuth: false,
    sessionTimeout: 60,
  })

  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsSaving(false)
    toast.success('Settings saved successfully', {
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

            {/* Push Notifications */}
            <div className="pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <DevicePhoneMobileIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">Push Notifications</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Get notifications on your device</p>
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
                    <span className="text-sm text-gray-700">New releases</span>
                    <ToggleSwitch
                      enabled={notifications.push.releases}
                      onChange={() => toggleNotification('push', 'releases')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Task updates</span>
                    <ToggleSwitch
                      enabled={notifications.push.tasks}
                      onChange={() => toggleNotification('push', 'tasks')}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">System status</span>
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
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <KeyIcon className="h-5 w-5 text-gray-400" />
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">Two-Factor Authentication</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Require a code from your phone to sign in</p>
                </div>
              </div>
              <ToggleSwitch
                enabled={security.twoFactorAuth}
                onChange={() => toggleSecurity('twoFactorAuth')}
              />
            </div>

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
