import { useState } from 'react'
import {
  KeyIcon,
  BellIcon,
  GlobeAltIcon,
  ShieldCheckIcon,
  TrashIcon,
} from '@heroicons/react/24/outline'

export default function Settings() {
  const [openaiKey, setOpenaiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [notifications, setNotifications] = useState({
    email: true,
    documentReady: true,
    weeklyDigest: false,
  })
  const [defaultModel, setDefaultModel] = useState('gpt-4')

  const handleSaveApiKey = () => {
    console.log('Save API key:', openaiKey)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your application preferences
        </p>
      </div>

      {/* AI Configuration */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex items-center gap-2">
          <KeyIcon className="h-4 w-4 text-gray-500" />
          <h2 className="text-sm font-semibold text-gray-900">AI Configuration</h2>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              OpenAI API Key (Optional)
            </label>
            <p className="text-xs text-gray-500 mb-2">
              Use your own API key for unlimited generations. Leave blank to use Wordable credits.
            </p>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-mono"
                />
                <button
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-500 hover:text-gray-700"
                >
                  {showKey ? 'Hide' : 'Show'}
                </button>
              </div>
              <button
                onClick={handleSaveApiKey}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
              >
                Save
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Default AI Model
            </label>
            <select
              value={defaultModel}
              onChange={(e) => setDefaultModel(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="gpt-4">GPT-4 (Most capable)</option>
              <option value="gpt-4-turbo">GPT-4 Turbo (Faster)</option>
              <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Economical)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex items-center gap-2">
          <BellIcon className="h-4 w-4 text-gray-500" />
          <h2 className="text-sm font-semibold text-gray-900">Notifications</h2>
        </div>
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Email notifications</p>
              <p className="text-xs text-gray-500">Receive important updates via email</p>
            </div>
            <button
              onClick={() => setNotifications(n => ({ ...n, email: !n.email }))}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notifications.email ? 'bg-primary-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications.email ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Document ready alerts</p>
              <p className="text-xs text-gray-500">Get notified when documents finish generating</p>
            </div>
            <button
              onClick={() => setNotifications(n => ({ ...n, documentReady: !n.documentReady }))}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notifications.documentReady ? 'bg-primary-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications.documentReady ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Weekly digest</p>
              <p className="text-xs text-gray-500">Summary of your document activity</p>
            </div>
            <button
              onClick={() => setNotifications(n => ({ ...n, weeklyDigest: !n.weeklyDigest }))}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notifications.weeklyDigest ? 'bg-primary-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notifications.weeklyDigest ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Regional Settings */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex items-center gap-2">
          <GlobeAltIcon className="h-4 w-4 text-gray-500" />
          <h2 className="text-sm font-semibold text-gray-900">Regional Settings</h2>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date Format
            </label>
            <select
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="us">MM/DD/YYYY (US)</option>
              <option value="eu">DD/MM/YYYY (EU)</option>
              <option value="iso">YYYY-MM-DD (ISO)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Currency
            </label>
            <select
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="usd">USD ($)</option>
              <option value="eur">EUR (€)</option>
              <option value="gbp">GBP (£)</option>
              <option value="aud">AUD (A$)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex items-center gap-2">
          <ShieldCheckIcon className="h-4 w-4 text-gray-500" />
          <h2 className="text-sm font-semibold text-gray-900">Security</h2>
        </div>
        <div className="p-4 space-y-4">
          <button
            onClick={() => console.log('Change password')}
            className="w-full text-left px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <p className="text-sm font-medium text-gray-700">Change password</p>
            <p className="text-xs text-gray-500">Update your account password</p>
          </button>

          <button
            onClick={() => console.log('Enable 2FA')}
            className="w-full text-left px-4 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <p className="text-sm font-medium text-gray-700">Two-factor authentication</p>
            <p className="text-xs text-gray-500">Add an extra layer of security</p>
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-xl border border-red-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-red-200 bg-red-50 flex items-center gap-2">
          <TrashIcon className="h-4 w-4 text-red-500" />
          <h2 className="text-sm font-semibold text-red-700">Danger Zone</h2>
        </div>
        <div className="p-4">
          <button
            onClick={() => console.log('Delete account')}
            className="w-full text-left px-4 py-3 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
          >
            <p className="text-sm font-medium text-red-700">Delete account</p>
            <p className="text-xs text-red-500">Permanently delete your account and all data</p>
          </button>
        </div>
      </div>
    </div>
  )
}
