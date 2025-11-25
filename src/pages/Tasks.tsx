import { useState, useEffect, useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { ArrowPathIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'
import { useProject } from '../contexts/ProjectContext'
import { API_BASE_URL } from '../utils/constants'

type CardCategory = 'feature' | 'enhancement' | 'fix' | 'design' | 'data'

interface Card {
  id: string
  title: string
  description?: string
  category: CardCategory
}

const categoryColors: Record<CardCategory, { bg: string; border: string; text: string; label: string }> = {
  feature: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-700',
    label: 'Feature'
  },
  enhancement: {
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    text: 'text-purple-700',
    label: 'Enhancement'
  },
  fix: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-700',
    label: 'Fix'
  },
  design: {
    bg: 'bg-pink-50',
    border: 'border-pink-200',
    text: 'text-pink-700',
    label: 'Design'
  },
  data: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    label: 'Data'
  }
}

interface List {
  id: string
  name: string
  cards: Card[]
}

interface ApiTask {
  id: number
  created_at: string
  updated_at: string
  trello_board_id: string
  name: string
  description: string | null
  category: string
  status: string
  project_id: number
}

interface ApiTasksResponse {
  success: boolean
  count: number
  tasks: ApiTask[]
}

// Map API status to list ID
const statusToListId = (status: string): string => {
  const normalized = status.toLowerCase().trim()
  if (normalized === 'to do' || normalized === 'todo') return 'todo'
  if (normalized === 'in progress' || normalized === 'in-progress') return 'in-progress'
  if (normalized === 'testing' || normalized === 'test') return 'testing'
  if (normalized === 'done' || normalized === 'completed' || normalized === 'complete') return 'done'
  // Default to 'todo' if status doesn't match
  return 'todo'
}

// Map API category to component category type
const mapCategory = (apiCategory: string): CardCategory => {
  const normalized = apiCategory.toLowerCase().trim()
  if (normalized.includes('bug') || normalized.includes('fix')) return 'fix'
  if (normalized.includes('design') || normalized.includes('ui') || normalized.includes('ux')) return 'design'
  if (normalized.includes('content') || normalized.includes('data') || normalized.includes('documentation')) return 'data'
  if (normalized.includes('enhancement') || normalized.includes('improvement') || normalized.includes('optimization')) return 'enhancement'
  // Default to 'feature' for everything else (backend, frontend, feature, etc.)
  return 'feature'
}

// Initialize empty lists structure
const emptyLists: List[] = [
  { id: 'todo', name: 'To Do', cards: [] },
  { id: 'in-progress', name: 'In Progress', cards: [] },
  { id: 'testing', name: 'Testing', cards: [] },
  { id: 'done', name: 'Done', cards: [] },
]

export default function Tasks() {
  const { getAccessTokenSilently } = useAuth0()
  const { selectedProject } = useProject()
  const [lists, setLists] = useState<List[]>(emptyLists)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    if (!selectedProject) {
      setLists(emptyLists)
      setIsLoading(false)
      return
    }

    try {
      setError(null)
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/tasks`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error((errorData as any).detail || errorData.message || `Failed to fetch tasks: ${response.statusText}`)
      }

      const data: ApiTasksResponse = await response.json()

      // Group tasks by status into lists
      const groupedLists: List[] = [
        { id: 'todo', name: 'To Do', cards: [] },
        { id: 'in-progress', name: 'In Progress', cards: [] },
        { id: 'testing', name: 'Testing', cards: [] },
        { id: 'done', name: 'Done', cards: [] },
      ]

      data.tasks.forEach((task) => {
        const listId = statusToListId(task.status)
        const list = groupedLists.find((l) => l.id === listId)
        if (list) {
          list.cards.push({
            id: task.id.toString(),
            title: task.name,
            description: task.description || undefined,
            category: mapCategory(task.category),
          })
        }
      })

      setLists(groupedLists)
    } catch (err) {
      console.error('Error fetching tasks:', err)
      setError('Failed to load tasks')
      toast.error('Failed to load tasks. Please try again.', {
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
      return false // Return false to indicate failure
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
    return true // Return true to indicate success
  }, [selectedProject, getAccessTokenSilently])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    const success = await fetchTasks()
    if (success) {
      toast.success('Tasks refreshed', {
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
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Tasks</h1>
          <p className="mt-1 text-sm text-gray-500">
            Follow along as we work on your project
          </p>
        </div>
        <button 
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="text-gray-400 hover:text-gray-600 transition-colors bg-transparent border-none outline-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowPathIcon 
            className={`h-5 w-5 ${isRefreshing ? 'animate-spin' : ''}`}
          />
        </button>
      </div>

      {/* Legend */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center flex-wrap gap-4">
          {Object.entries(categoryColors).map(([category, colors]) => (
            <div key={category} className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${colors.bg} border ${colors.border}`}></div>
              <span className="text-xs text-gray-700">{colors.label}</span>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <XCircleIcon className="h-5 w-5 text-red-600" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      )}

      {!selectedProject && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-sm text-gray-500">No project selected. Please select a project to view tasks.</p>
        </div>
      )}

      {selectedProject && (
        <div className="h-[calc(100vh-3rem)]">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <ArrowPathIcon className="h-8 w-8 text-gray-400 animate-spin mx-auto mb-2" />
                <p className="text-sm text-gray-500">Loading tasks...</p>
              </div>
            </div>
          ) : (
            <div className="flex gap-4 h-full pb-4">
              {lists.map((list) => (
                <div
                  key={list.id}
                  className="flex-1 bg-gray-100 rounded-lg p-4 flex flex-col min-w-0"
                >
                  <h2 className="text-sm font-semibold text-gray-900 mb-4">
                    {list.name} {list.cards.length > 0 && `(${list.cards.length})`}
                  </h2>
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {list.cards.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-xs text-gray-400">No tasks</p>
                      </div>
                    ) : (
                      list.cards.map((card) => {
                        const colors = categoryColors[card.category]
                        return (
                          <div
                            key={card.id}
                            className={`bg-white rounded-lg p-3 shadow-sm border-l-4 ${colors.border} ${colors.bg}`}
                          >
                            <div className="flex items-start justify-between mb-1">
                              <h3 className="text-sm font-medium text-gray-900">{card.title}</h3>
                              <span className="text-xs text-gray-400 font-mono ml-2 flex-shrink-0">#{card.id}</span>
                            </div>
                            {card.description && (
                              <p className="text-xs text-gray-500 mt-1">{card.description}</p>
                            )}
                            <div className="mt-2">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors.text} ${colors.bg}`}>
                                {colors.label}
                              </span>
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
