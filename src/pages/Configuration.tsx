import { useState } from 'react'
import { PlusIcon, TrashIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

interface ConfigEntry {
  id: string
  key: string
  value: string
}

export default function Configuration() {
  const [configs, setConfigs] = useState<ConfigEntry[]>([
    { id: '1', key: 'API_URL', value: 'https://api.example.com' },
    { id: '2', key: 'ENVIRONMENT', value: 'production' },
    { id: '3', key: 'MAX_RETRIES', value: '3' },
  ])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newKey, setNewKey] = useState('')
  const [newValue, setNewValue] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const handleAdd = () => {
    if (!newKey.trim() || !newValue.trim()) {
      toast.error('Please enter both key and value', {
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

    // Check for duplicate keys
    if (configs.some(c => c.key === newKey.trim())) {
      toast.error('Key already exists', {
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

  const handleDelete = (id: string) => {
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

  const handleUpdate = (id: string, key: string, value: string) => {
    if (!key.trim() || !value.trim()) {
      toast.error('Please enter both key and value', {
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

    // Check for duplicate keys (excluding current entry)
    if (configs.some(c => c.id !== id && c.key === key.trim())) {
      toast.error('Key already exists', {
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Configuration</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage key-value configuration settings
        </p>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Key-Value Store</h2>
              <p className="text-sm text-gray-500 mt-1">
                Add, edit, or remove configuration entries
              </p>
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

        <div className="divide-y divide-gray-200">
          {/* Add New Entry Form */}
          {isAdding && (
            <div className="p-6 bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="md:col-span-2">
                  <label htmlFor="new-key" className="block text-sm font-medium text-gray-700 mb-1">
                    Key
                  </label>
                  <input
                    id="new-key"
                    type="text"
                    value={newKey}
                    onChange={(e) => setNewKey(e.target.value)}
                    placeholder="e.g., API_URL"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleAdd()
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
                    Value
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
                        handleAdd()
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
                    onClick={handleAdd}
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
            <div className="p-12 text-center">
              <p className="text-sm text-gray-500">No configuration entries yet</p>
              <p className="text-xs text-gray-400 mt-1">Click "Add Entry" to create your first configuration</p>
            </div>
          ) : (
            configs.map((config) => (
              <div key={config.id} className="p-6 hover:bg-gray-50 transition-colors">
                {editingId === config.id ? (
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Key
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
                            handleUpdate(config.id, config.key, config.value)
                          } else if (e.key === 'Escape') {
                            setEditingId(null)
                          }
                        }}
                        autoFocus
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Value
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
                            handleUpdate(config.id, config.key, config.value)
                          } else if (e.key === 'Escape') {
                            setEditingId(null)
                          }
                        }}
                      />
                    </div>
                    <div className="flex items-end space-x-2">
                      <button
                        onClick={() => handleUpdate(config.id, config.key, config.value)}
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
                        <p className="text-xs font-medium text-gray-500 mb-1">Key</p>
                        <p className="text-sm font-semibold text-gray-900 font-mono">{config.key}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">Value</p>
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
                        onClick={() => handleDelete(config.id)}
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
  )
}

