import { useState, useEffect, useCallback, Fragment } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { API_BASE_URL } from '../utils/constants'
import { toast } from 'react-hot-toast'
import {
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ChartBarIcon,
  CalendarIcon,
  UserIcon,
  FireIcon,
  ListBulletIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline'
import { useProject } from '../contexts/ProjectContext'
import {
  getStageInfo,
  getStageIndex,
  LIFECYCLE_STAGES,
  mapStatusToLifecycleStage,
  getStatusColor,
  isPreLaunchStatus,
  isCompletedStatus,
} from '../utils/projectStatus'

type CardCategory = 'feature' | 'enhancement' | 'fix' | 'design' | 'data'

interface Card {
  id: string
  title: string
  description?: string
  category: CardCategory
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
  detail?: string
}

// Map API status to list ID
const statusToListId = (status: string): string => {
  const normalized = status.toLowerCase().trim()
  if (normalized === 'to do' || normalized === 'todo') return 'todo'
  if (normalized === 'in progress' || normalized === 'in-progress') return 'in-progress'
  if (normalized === 'testing' || normalized === 'test') return 'testing'
  if (normalized === 'done' || normalized === 'completed' || normalized === 'complete') return 'done'
  return 'todo'
}

// Map API category to component category type
const mapCategory = (apiCategory: string): CardCategory => {
  const normalized = apiCategory.toLowerCase().trim()
  if (normalized.includes('bug') || normalized.includes('fix')) return 'fix'
  if (normalized.includes('design') || normalized.includes('ui') || normalized.includes('ux')) return 'design'
  if (normalized.includes('content') || normalized.includes('data') || normalized.includes('documentation')) return 'data'
  if (normalized.includes('enhancement') || normalized.includes('improvement') || normalized.includes('optimization')) return 'enhancement'
  return 'feature'
}

interface ApiBlocker {
  id: number
  name: string
  description: string
  impact: string
  project_id: number
  created_at: string
  updated_at: string
}

interface ApiBlockersResponse {
  success: boolean
  count: number
  blockers: ApiBlocker[]
  detail?: string
}

interface Blocker {
  id: string
  name: string
  description: string
  impact: string
}

interface ApiRisk {
  id: number
  name: string
  description: string
  impact: string
  probability: string
  project_id: number
  created_at: string
  updated_at: string
}

interface ApiRisksResponse {
  success: boolean
  count: number
  risks: ApiRisk[]
  detail?: string
}

interface Risk {
  id: string
  name: string
  description: string
  impact: string
  probability: string
}

interface ApiNote {
  id: number
  name: string
  author: string
  project_id: number
  created_at: string
  updated_at: string
}

interface ApiNotesResponse {
  success: boolean
  count: number
  notes: ApiNote[]
  detail?: string
}

interface Note {
  id: string
  name: string
  author: string
  created_at: string
}

interface ApiActivity {
  id: number
  name: string
  author: string
  project_id: number
  created_at: string
  updated_at: string
}

interface ApiActivitiesResponse {
  success: boolean
  count: number
  activities: ApiActivity[]
  detail?: string
}

interface Activity {
  id: string
  name: string
  author: string
  created_at: string
}

// Map impact to severity for color coding
const mapImpactToSeverity = (impact: string): 'high' | 'medium' | 'low' => {
  const normalized = impact.toLowerCase().trim()
  if (normalized.includes('high') || normalized.includes('critical')) return 'high'
  if (normalized.includes('medium') || normalized.includes('moderate')) return 'medium'
  return 'low'
}




function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function getSeverityColor(severity: string) {
  switch (severity) {
    case 'high':
      return 'bg-red-100 text-red-800 border-red-200'
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'low':
      return 'bg-blue-100 text-blue-800 border-blue-200'
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

function getImpactBorderColor(severity: string): string {
  switch (severity) {
    case 'high':
      return 'border-red-400'
    case 'medium':
      return 'border-yellow-400'
    case 'low':
      return 'border-blue-400'
    default:
      return 'border-gray-400'
  }
}

// Status color function moved to utils/projectStatus.ts


export default function Overview() {
  const { getAccessTokenSilently } = useAuth0()
  const { selectedProject, refreshProjects } = useProject()
  const [lists, setLists] = useState<List[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [blockers, setBlockers] = useState<Blocker[]>([])
  const [blockersLoading, setBlockersLoading] = useState(true)
  const [risks, setRisks] = useState<Risk[]>([])
  const [risksLoading, setRisksLoading] = useState(true)
  const [notes, setNotes] = useState<Note[]>([])
  const [notesLoading, setNotesLoading] = useState(true)
  const [activity, setActivity] = useState<Activity[]>([])
  const [activityLoading, setActivityLoading] = useState(true)
  
  // Queue number state
  const [queueNumber, setQueueNumber] = useState<number | null>(null)
  const [queueLoading, setQueueLoading] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const fetchTasks = useCallback(async () => {
    if (!selectedProject) {
      setLists([])
      setIsLoading(false)
      return
    }

    try {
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

      const data: ApiTasksResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || `Failed to fetch tasks: ${response.statusText}`)
      }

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
      setLists([])
    } finally {
      setIsLoading(false)
    }
  }, [selectedProject, getAccessTokenSilently])

  const fetchBlockers = useCallback(async () => {
    if (!selectedProject) {
      setBlockers([])
      setBlockersLoading(false)
      return
    }

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/blockers`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      const data: ApiBlockersResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || `Failed to fetch blockers: ${response.statusText}`)
      }

      const formattedBlockers: Blocker[] = data.blockers.map((blocker) => ({
        id: blocker.id.toString(),
        name: blocker.name,
        description: blocker.description,
        impact: blocker.impact,
      }))

      setBlockers(formattedBlockers)
    } catch (err) {
      console.error('Error fetching blockers:', err)
      setBlockers([])
    } finally {
      setBlockersLoading(false)
    }
  }, [selectedProject, getAccessTokenSilently])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const fetchRisks = useCallback(async () => {
    if (!selectedProject) {
      setRisks([])
      setRisksLoading(false)
      return
    }

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/risks`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      const data: ApiRisksResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || `Failed to fetch risks: ${response.statusText}`)
      }

      const formattedRisks: Risk[] = data.risks.map((risk) => ({
        id: risk.id.toString(),
        name: risk.name,
        description: risk.description,
        impact: risk.impact,
        probability: risk.probability,
      }))

      setRisks(formattedRisks)
    } catch (err) {
      console.error('Error fetching risks:', err)
      setRisks([])
    } finally {
      setRisksLoading(false)
    }
  }, [selectedProject, getAccessTokenSilently])

  useEffect(() => {
    fetchBlockers()
  }, [fetchBlockers])

  const fetchNotes = useCallback(async () => {
    if (!selectedProject) {
      setNotes([])
      setNotesLoading(false)
      return
    }

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/notes`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      const data: ApiNotesResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || `Failed to fetch notes: ${response.statusText}`)
      }

      const formattedNotes: Note[] = data.notes.map((note) => ({
        id: note.id.toString(),
        name: note.name,
        author: note.author,
        created_at: note.created_at,
      }))

      setNotes(formattedNotes)
    } catch (err) {
      console.error('Error fetching notes:', err)
      setNotes([])
    } finally {
      setNotesLoading(false)
    }
  }, [selectedProject, getAccessTokenSilently])

  useEffect(() => {
    fetchRisks()
  }, [fetchRisks])

  const fetchActivities = useCallback(async () => {
    if (!selectedProject) {
      setActivity([])
      setActivityLoading(false)
      return
    }

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/activities`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      const data: ApiActivitiesResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || `Failed to fetch activities: ${response.statusText}`)
      }

      const formattedActivities: Activity[] = data.activities.map((activity) => ({
        id: activity.id.toString(),
        name: activity.name,
        author: activity.author,
        created_at: activity.created_at,
      }))

      setActivity(formattedActivities)
    } catch (err) {
      console.error('Error fetching activities:', err)
      setActivity([])
    } finally {
      setActivityLoading(false)
    }
  }, [selectedProject, getAccessTokenSilently])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  useEffect(() => {
    fetchActivities()
  }, [fetchActivities])

  // Get normalized status for queue checking
  const normalizedStatus = selectedProject?.status?.toLowerCase().trim()

  // Fetch queue number
  const fetchQueueNumber = useCallback(async () => {
    if (!selectedProject?.id) {
      setQueueNumber(null)
      setQueueLoading(false)
      return
    }

    // Only fetch if project is queued
    const projectStatus = selectedProject?.status?.toLowerCase().trim()
    if (projectStatus !== 'queued') {
      setQueueNumber(null)
      setQueueLoading(false)
      return
    }

    setQueueLoading(true)

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/queue-number`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setQueueNumber(data.queue_number)
      } else {
        setQueueNumber(null)
      }
    } catch (error) {
      console.error('Error fetching queue number:', error)
      setQueueNumber(null)
    } finally {
      setQueueLoading(false)
    }
  }, [selectedProject?.id, normalizedStatus, getAccessTokenSilently])

  // Fetch queue number when project is queued
  useEffect(() => {
    if (normalizedStatus !== 'queued') {
      setQueueNumber(null)
      return
    }

    // Fetch once when project becomes queued
    fetchQueueNumber()
  }, [normalizedStatus, fetchQueueNumber])

  // Calculate statistics from real data
  const totalTasks = lists.reduce((sum, list) => sum + list.cards.length, 0)
  const completedTasks = lists.find((list) => list.id === 'done')?.cards.length || 0
  const inProgressTasks = lists.find((list) => list.id === 'in-progress')?.cards.length || 0
  const todoTasks = lists.find((list) => list.id === 'todo')?.cards.length || 0
  const testingTasks = lists.find((list) => list.id === 'testing')?.cards.length || 0
  
  // Calculate completion percentage
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  // Calculate tasks by category
  const tasksByCategory = lists.reduce((acc, list) => {
    list.cards.forEach((card) => {
      acc[card.category] = (acc[card.category] || 0) + 1
    })
    return acc
  }, {} as Record<string, number>)

  // Get lifecycle stage from project status column
  const lifecycleStage = mapStatusToLifecycleStage(selectedProject?.status)
  const stageInfo = getStageInfo(lifecycleStage)
  const isPreStart = isPreLaunchStatus(selectedProject?.status)
  
  // Project status from database (for in-progress projects: on-track, at-risk, behind)
  // For pre-start projects, status contains the lifecycle stage
  const projectStatus = !selectedProject || isLoading 
    ? null 
    : isPreStart 
      ? null 
      : selectedProject.status || (completionPercentage >= 80 ? 'on-track' : completionPercentage >= 60 ? 'at-risk' : 'behind')
  
  // Use estimated_launch_date from database
  const estimatedCompletion = selectedProject?.estimated_launch_date 
    ? new Date(selectedProject.estimated_launch_date)
    : null

  const handleRefresh = async () => {
    if (!selectedProject) return
    
    setIsRefreshing(true)
    // Reset loading states to force fresh fetches
    setIsLoading(true)
    setBlockersLoading(true)
    setRisksLoading(true)
    setNotesLoading(true)
    setActivityLoading(true)
    setQueueLoading(true)
    
    try {
      // Refresh projects first to get updated status, then refresh all other data
      if (refreshProjects) {
        await refreshProjects(selectedProject.id)
      }
      
      // Refresh all other data in parallel
      await Promise.all([
        fetchTasks(),
        fetchBlockers(),
        fetchRisks(),
        fetchNotes(),
        fetchActivities(),
        fetchQueueNumber(),
      ])
      toast.success('Overview refreshed', {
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
    } catch (err) {
      console.error('Error refreshing overview:', err)
      toast.error('Failed to refresh overview. Please try again.', {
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
      })
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <div className="space-y-4 md:space-y-6 pb-6 md:pb-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Overview</h1>
          <p className="mt-1 text-sm text-gray-500">
            Project status, progress, and key information at a glance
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

      {/* Project Status & ETA */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="text-lg font-semibold text-gray-900">Project Journey</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              {isPreStart && stageInfo ? (
                <>
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="h-3 w-3 rounded-full bg-primary-500" />
                    <span className="text-sm font-medium text-gray-700">Status</span>
                  </div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <p className="text-2xl font-bold text-gray-900">{stageInfo.label}</p>
                      <div className="group relative">
                        <InformationCircleIcon className="h-4 w-4 text-gray-400 cursor-help" />
                        <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-10 w-64 p-2 bg-gray-900 text-white text-xs rounded shadow-lg">
                          {stageInfo.description}
                          <div className="absolute left-2 top-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Queue number display for queued status - inline */}
                    {normalizedStatus === 'queued' && (
                      <div className="flex items-center space-x-2 px-3 py-1.5 bg-primary-50 rounded-lg border border-primary-200">
                        <span className="text-xs font-medium text-primary-700">Your Position:</span>
                        {queueLoading ? (
                          <svg className="h-4 w-4 text-primary-600 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        ) : queueNumber !== null ? (
                          <span className="text-sm font-bold text-primary-900">#{queueNumber}</span>
                        ) : (
                          <span className="text-sm text-primary-700">—</span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Mini progress indicator */}
                  <div className="space-y-2">
                    <div className="relative h-2">
                      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-500 transition-all duration-500"
                          style={{ 
                            width: lifecycleStage && getStageIndex(lifecycleStage) < 4
                              ? (() => {
                                  const currentIdx = getStageIndex(lifecycleStage)
                                  const currentPos = 15 + (currentIdx / 4) * 75
                                  const nextPos = 15 + ((currentIdx + 1) / 4) * 75
                                  return `${(currentPos + nextPos) / 2}%`
                                })()
                              : lifecycleStage
                              ? `${15 + (getStageIndex(lifecycleStage) / 4) * 75}%`
                              : '15%'
                          }}
                        />
                      </div>
                      {/* Stage markers positioned absolutely to align with progress bar */}
                      <div className="absolute top-0 left-0 right-0 h-1.5 flex items-center pointer-events-none">
                        {LIFECYCLE_STAGES.slice(0, 5).map((stage, idx) => {
                          const isCompleted = getStageIndex(lifecycleStage) > idx
                          const isCurrent = getStageIndex(lifecycleStage) === idx
                          const isLastStage = idx === 4
                          const isApprovedStage = stage.stage === 'approved'
                          // Calculate position: 15% at start, 90% at end, evenly distributed
                          const position = 15 + (idx / 4) * 75
                          // Calculate exactly halfway position to next stage
                          const nextPosition = 15 + ((idx + 1) / 4) * 75
                          const halfwayPosition = (position + nextPosition) / 2
                          return (
                            <Fragment key={stage.stage}>
                              <div 
                                className="absolute"
                                style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
                              >
                                <div className={`h-2 w-2 rounded-full ${
                                  isCompleted ? 'bg-primary-600' : isCurrent ? 'bg-primary-500 ring-2 ring-primary-200' : 'bg-gray-300'
                                }`} />
                              </div>
                              {/* Blinking dot exactly halfway to next stage when current, or when approved stage is completed */}
                              {((isCurrent && !isLastStage) || (isApprovedStage && isCompleted && !isLastStage)) && (
                                <div 
                                  className="absolute animate-pulse"
                                  style={{ left: `${halfwayPosition}%`, transform: 'translateX(-50%)' }}
                                >
                                  <div className="h-2 w-2 rounded-full bg-primary-400 ring-2 ring-primary-200" />
                                </div>
                              )}
                            </Fragment>
                          )
                        })}
                      </div>
                    </div>
                    {/* Stage labels aligned with markers */}
                    <div className="relative pt-0.5 h-4">
                      {LIFECYCLE_STAGES.slice(0, 5).map((stage, idx) => {
                        const isCurrent = getStageIndex(lifecycleStage) === idx
                        const isCompleted = getStageIndex(lifecycleStage) > idx
                        const isApproved = stage.stage === 'approved' && (isCompleted || isCurrent)
                        // Use shorter labels for display
                        const displayLabel = stage.stage === 'quoted' ? 'Quoted' : 
                                            stage.stage === 'approved' ? 'Approved' :
                                            stage.label.split(' ')[0]
                        // Calculate position to match dots: 15% at start, 90% at end, evenly distributed
                        const position = 15 + (idx / 4) * 75
                        return (
                          <div 
                            key={stage.stage} 
                            className="absolute text-center flex items-center justify-center gap-1"
                            style={{ 
                              left: `${position}%`,
                              transform: 'translateX(-50%)'
                            }}
                          >
                            <span className={`text-[10px] leading-tight ${
                              isCurrent ? 'text-primary-600 font-medium' : 'text-gray-500'
                            }`}>
                              {displayLabel}
                            </span>
                            {isApproved && (
                              <CheckCircleIcon className="h-3 w-3 text-green-500" />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center space-x-3 mb-3">
                    {projectStatus ? (
                      <div
                        className={`h-3 w-3 rounded-full ${getStatusColor(projectStatus)}`}
                      />
                    ) : (
                      <div className="h-3 w-3 rounded-full bg-gray-200" />
                    )}
                    <span className="text-sm font-medium text-gray-700">Status</span>
                  </div>
                  {projectStatus ? (
                    <p className="text-2xl font-bold text-gray-900 capitalize">{projectStatus.replace(/-/g, ' ')}</p>
                  ) : (
                    <p className="text-2xl font-bold text-gray-400">—</p>
                  )}
                </>
              )}
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <CalendarIcon className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">
                  {isCompletedStatus(projectStatus) ? 'Completed Date' : 'Estimated Completion'}
                </span>
              </div>
              {estimatedCompletion ? (
                <>
                  <p className="text-2xl font-bold text-gray-900">{formatDate(estimatedCompletion)}</p>
                  {!isCompletedStatus(projectStatus) && (
                    <p className="text-xs text-gray-500 mt-1">
                      {(() => {
                        const daysRemaining = Math.ceil((estimatedCompletion.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                        if (daysRemaining < 0) {
                          return `${Math.abs(daysRemaining)} days overdue`
                        } else if (daysRemaining === 0) {
                          return 'Due today'
                        } else {
                          return `${daysRemaining} days remaining`
                        }
                      })()}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-2xl font-bold text-gray-400">TBD</p>
              )}
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <ChartBarIcon className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Overall Progress</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{completionPercentage}%</p>
              <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${projectStatus ? getStatusColor(projectStatus) : 'bg-gray-300'}`}
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Task Summary */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-200 shadow-sm p-5 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-16 mb-1"></div>
              <div className="h-3 bg-gray-200 rounded w-24"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">To Do</span>
              <ListBulletIcon className="h-5 w-5 text-gray-400" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{todoTasks}</p>
            <p className="text-xs text-gray-500 mt-1">pending tasks</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">In Progress</span>
              <ClockIcon className="h-5 w-5 text-blue-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{inProgressTasks}</p>
            <p className="text-xs text-gray-500 mt-1">actively worked on</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">In Testing</span>
              <ChartBarIcon className="h-5 w-5 text-purple-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{testingTasks}</p>
            <p className="text-xs text-gray-500 mt-1">awaiting validation</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Completed</span>
              <CheckCircleIcon className="h-5 w-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{completedTasks}</p>
            <p className="text-xs text-gray-500 mt-1">of {totalTasks} total tasks</p>
          </div>
        </div>
      )}

      {/* Progress Visualizations */}
      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden animate-pulse">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <div className="h-5 bg-gray-200 rounded w-40"></div>
              </div>
              <div className="p-6 space-y-4">
                {[1, 2, 3, 4].map((j) => (
                  <div key={j}>
                    <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded-full"></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Progress Chart */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <h2 className="text-lg font-semibold text-gray-900">Progress Breakdown</h2>
            </div>
            <div className="p-6">
              {totalTasks === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No tasks available</p>
              ) : (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">To Do</span>
                      <span className="text-sm font-semibold text-gray-900">{todoTasks}</span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gray-400 transition-all duration-500"
                        style={{ width: `${totalTasks > 0 ? (todoTasks / totalTasks) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">In Progress</span>
                      <span className="text-sm font-semibold text-gray-900">{inProgressTasks}</span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 transition-all duration-500"
                        style={{ width: `${totalTasks > 0 ? (inProgressTasks / totalTasks) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Testing</span>
                      <span className="text-sm font-semibold text-gray-900">{testingTasks}</span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-purple-500 transition-all duration-500"
                        style={{ width: `${totalTasks > 0 ? (testingTasks / totalTasks) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Done</span>
                      <span className="text-sm font-semibold text-gray-900">{completedTasks}</span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 transition-all duration-500"
                        style={{ width: `${totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tasks by Category */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <h2 className="text-lg font-semibold text-gray-900">Tasks by Category</h2>
            </div>
            <div className="p-6">
              {Object.keys(tasksByCategory).length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No tasks by category</p>
              ) : (
                <div className="space-y-4">
                  {Object.entries(tasksByCategory).map(([category, count]) => {
                    const categoryLabels: Record<string, string> = {
                      feature: 'Features',
                      enhancement: 'Enhancements',
                      fix: 'Fixes',
                      design: 'Design',
                      data: 'Data',
                    }
                    const categoryColors: Record<string, string> = {
                      feature: 'bg-blue-500',
                      enhancement: 'bg-purple-500',
                      fix: 'bg-amber-500',
                      design: 'bg-pink-500',
                      content: 'bg-emerald-500',
                    }
                    return (
                      <div key={category}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">{categoryLabels[category] || category}</span>
                          <span className="text-sm font-semibold text-gray-900">{count}</span>
                        </div>
                        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${categoryColors[category] || 'bg-gray-500'} transition-all duration-500`}
                            style={{ width: `${totalTasks > 0 ? (count / totalTasks) * 100 : 0}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Blockers, Risks, and Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Blockers */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center space-x-2">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
              <h2 className="text-lg font-semibold text-gray-900">Blockers</h2>
            </div>
          </div>
          <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
            {blockersLoading ? (
              <div className="text-center py-4">
                <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-gray-400 border-r-transparent"></div>
                <p className="text-sm text-gray-500 mt-2">Loading blockers...</p>
              </div>
            ) : blockers.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No blockers at this time</p>
            ) : (
              blockers.map((blocker) => {
                const severity = mapImpactToSeverity(blocker.impact)
                return (
                  <div key={blocker.id} className={`border-l-4 ${getImpactBorderColor(severity)} pl-4 py-2`}>
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="text-sm font-semibold text-gray-900">{blocker.name}</h3>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getSeverityColor(severity)}`}
                      >
                        {blocker.impact}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{blocker.description}</p>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Risks */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center space-x-2">
              <FireIcon className="h-5 w-5 text-orange-500" />
              <h2 className="text-lg font-semibold text-gray-900">Risks</h2>
            </div>
          </div>
          <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
            {risksLoading ? (
              <div className="text-center py-4">
                <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-gray-400 border-r-transparent"></div>
                <p className="text-sm text-gray-500 mt-2">Loading risks...</p>
              </div>
            ) : risks.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No identified risks</p>
            ) : (
              risks.map((risk) => {
                const severity = mapImpactToSeverity(risk.impact)
                return (
                  <div key={risk.id} className={`border-l-4 ${getImpactBorderColor(severity)} pl-4 py-2`}>
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="text-sm font-semibold text-gray-900">{risk.name}</h3>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getSeverityColor(severity)}`}
                      >
                        {risk.impact}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{risk.description}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Probability: <span className="font-medium capitalize">{risk.probability}</span>
                    </p>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Notes */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center space-x-2">
              <InformationCircleIcon className="h-5 w-5 text-blue-500" />
              <h2 className="text-lg font-semibold text-gray-900">Notes</h2>
            </div>
          </div>
          <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
            {notesLoading ? (
              <div className="text-center py-4">
                <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-gray-400 border-r-transparent"></div>
                <p className="text-sm text-gray-500 mt-2">Loading notes...</p>
              </div>
            ) : notes.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No notes yet</p>
            ) : (
              notes.map((note) => (
                <div
                  key={note.id}
                  className="border-l-4 border-blue-400 pl-4 py-2"
                >
                  <p className="text-xs text-gray-900">{note.name}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-500">{note.author}</span>
                    <span className="text-xs text-gray-400">{formatTimeAgo(new Date(note.created_at))}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {activityLoading ? (
            <div className="p-12 text-center">
              <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-gray-400 border-r-transparent"></div>
              <p className="text-sm text-gray-500 mt-2">Loading activities...</p>
            </div>
          ) : activity.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-gray-500">No recent activity</p>
            </div>
          ) : (
            activity.map((item) => (
              <div key={item.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-0.5">
                    <ClockIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{item.name}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <UserIcon className="h-3 w-3 text-gray-400" />
                      <span className="text-xs text-gray-500">{item.author}</span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500">{formatTimeAgo(new Date(item.created_at))}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
