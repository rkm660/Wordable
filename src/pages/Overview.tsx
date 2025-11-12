import { useState } from 'react'
import {
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ChartBarIcon,
  CalendarIcon,
  UserIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  FireIcon,
} from '@heroicons/react/24/outline'
import { ArrowPathIcon } from '@heroicons/react/24/outline'

type CardCategory = 'feature' | 'enhancement' | 'fix' | 'design' | 'content'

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

// Mock data - in real app, this would come from the same source as Tasks
const mockLists: List[] = [
  {
    id: 'todo',
    name: 'To Do',
    cards: [
      { id: '1', title: 'Implement user authentication', description: 'Set up JWT tokens and login flow', category: 'feature' },
      { id: '2', title: 'Design database schema', description: 'Create ERD and define all tables', category: 'feature' },
      { id: '3', title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated deployments', category: 'enhancement' },
      { id: '4', title: 'Create API documentation', description: 'Write OpenAPI specs for all endpoints', category: 'content' },
      { id: '5', title: 'Build landing page', description: 'Design and implement homepage with hero section', category: 'design' },
      { id: '6', title: 'Implement file upload feature', description: 'Allow users to upload images and documents', category: 'feature' },
      { id: '7', title: 'Add email notifications', description: 'Integrate SendGrid for transactional emails', category: 'feature' },
      { id: '8', title: 'Create admin dashboard', description: 'Build interface for managing users and content', category: 'feature' },
      { id: '9', title: 'Implement search functionality', description: 'Add full-text search across all content', category: 'feature' },
      { id: '10', title: 'Set up error tracking', description: 'Configure Sentry for production error monitoring', category: 'enhancement' },
      { id: '11', title: 'Design mobile responsive layout', description: 'Ensure all pages work on mobile devices', category: 'design' },
      { id: '12', title: 'Add user profile pages', description: 'Create profile view and edit functionality', category: 'feature' },
      { id: '13', title: 'Implement payment integration', description: 'Set up Stripe for subscription payments', category: 'feature' },
      { id: '14', title: 'Create onboarding flow', description: 'Build welcome tutorial for new users', category: 'design' },
    ],
  },
  {
    id: 'in-progress',
    name: 'In Progress',
    cards: [
      { id: '15', title: 'Build REST API endpoints', description: 'Create CRUD operations for main resources', category: 'feature' },
      { id: '16', title: 'Implement real-time chat', description: 'Add WebSocket support for messaging', category: 'feature' },
      { id: '17', title: 'Create data export feature', description: 'Allow users to download their data as CSV', category: 'feature' },
      { id: '18', title: 'Build analytics dashboard', description: 'Show usage statistics and metrics', category: 'feature' },
      { id: '19', title: 'Implement rate limiting', description: 'Add API throttling to prevent abuse', category: 'enhancement' },
    ],
  },
  {
    id: 'testing',
    name: 'Testing',
    cards: [
      { id: '20', title: 'Write unit tests', description: 'Add Jest tests for all utility functions', category: 'enhancement' },
      { id: '21', title: 'Integration testing', description: 'Test API endpoints with real database', category: 'enhancement' },
      { id: '22', title: 'E2E testing setup', description: 'Configure Playwright for browser testing', category: 'enhancement' },
      { id: '23', title: 'Performance testing', description: 'Load test API endpoints under stress', category: 'enhancement' },
      { id: '24', title: 'Security audit', description: 'Review code for vulnerabilities and best practices', category: 'fix' },
      { id: '25', title: 'Accessibility testing', description: 'Ensure WCAG compliance for all pages', category: 'enhancement' },
    ],
  },
  {
    id: 'done',
    name: 'Done',
    cards: [
      { id: '26', title: 'Project initialization', description: 'Set up repository and basic project structure', category: 'feature' },
      { id: '27', title: 'Environment configuration', description: 'Configure dev, staging, and production environments', category: 'enhancement' },
      { id: '28', title: 'Initial design mockups', description: 'Created wireframes for all major features', category: 'design' },
      { id: '29', title: 'Database setup', description: 'Created initial migrations and seed data', category: 'feature' },
      { id: '30', title: 'Deployment pipeline', description: 'Set up automated deployments to production', category: 'enhancement' },
      { id: '31', title: 'Logo and branding', description: 'Finalized company logo and color scheme', category: 'design' },
    ],
  },
]

interface Blocker {
  id: string
  title: string
  description: string
  severity: 'high' | 'medium' | 'low'
  relatedTask?: string
}

interface Risk {
  id: string
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
  probability: 'high' | 'medium' | 'low'
}

interface Note {
  id: string
  content: string
  author: string
  timestamp: Date
  type: 'info' | 'warning' | 'success'
}

interface Activity {
  id: string
  action: string
  task?: string
  user: string
  timestamp: Date
  type: 'task_completed' | 'task_created' | 'task_updated' | 'blocker_added' | 'note_added'
}

// Mock data
const mockBlockers: Blocker[] = [
  {
    id: '1',
    title: 'Third-party API rate limits',
    description: 'Stripe API has strict rate limits that may impact payment processing during peak times',
    severity: 'medium',
    relatedTask: '13',
  },
  {
    id: '2',
    title: 'Database migration complexity',
    description: 'Complex schema changes require careful migration strategy to avoid downtime',
    severity: 'high',
    relatedTask: '2',
  },
]

const mockRisks: Risk[] = [
  {
    id: '1',
    title: 'Scope creep in authentication',
    description: 'Additional security requirements may extend timeline',
    impact: 'medium',
    probability: 'medium',
  },
  {
    id: '2',
    title: 'Third-party service dependencies',
    description: 'Delays in external service integrations could impact delivery',
    impact: 'high',
    probability: 'low',
  },
]

const mockNotes: Note[] = [
  {
    id: '1',
    content: 'Consider adding two-factor authentication in Phase 2',
    author: 'Development Team',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    type: 'info',
  },
  {
    id: '2',
    content: 'Performance testing revealed some bottlenecks in API endpoints',
    author: 'QA Team',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    type: 'warning',
  },
  {
    id: '3',
    content: 'Successfully completed initial deployment to staging environment',
    author: 'DevOps',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
    type: 'success',
  },
]

const mockActivity: Activity[] = [
  {
    id: '1',
    action: 'Completed task: Database setup',
    task: '29',
    user: 'Development Team',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    type: 'task_completed',
  },
  {
    id: '2',
    action: 'Created task: Implement payment integration',
    task: '13',
    user: 'Project Manager',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
    type: 'task_created',
  },
  {
    id: '3',
    action: 'Updated task: Build REST API endpoints',
    task: '15',
    user: 'Development Team',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
    type: 'task_updated',
  },
  {
    id: '4',
    action: 'Added blocker: Third-party API rate limits',
    user: 'Development Team',
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
    type: 'blocker_added',
  },
  {
    id: '5',
    action: 'Completed task: Deployment pipeline',
    task: '30',
    user: 'DevOps',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    type: 'task_completed',
  },
]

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

function getImpactColor(impact: string) {
  switch (impact) {
    case 'high':
      return 'text-red-600'
    case 'medium':
      return 'text-yellow-600'
    case 'low':
      return 'text-blue-600'
    default:
      return 'text-gray-600'
  }
}

export default function Overview() {
  const [lists] = useState<List[]>(mockLists)
  const [blockers] = useState<Blocker[]>(mockBlockers)
  const [risks] = useState<Risk[]>(mockRisks)
  const [notes] = useState<Note[]>(mockNotes)
  const [activity] = useState<Activity[]>(mockActivity)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Calculate statistics
  const totalTasks = lists.reduce((sum, list) => sum + list.cards.length, 0)
  const completedTasks = lists.find((list) => list.id === 'done')?.cards.length || 0
  const inProgressTasks = lists.find((list) => list.id === 'in-progress')?.cards.length || 0
  const todoTasks = lists.find((list) => list.id === 'todo')?.cards.length || 0
  const testingTasks = lists.find((list) => list.id === 'testing')?.cards.length || 0
  const completionPercentage = Math.round((completedTasks / totalTasks) * 100)

  // Calculate tasks by category
  const tasksByCategory = lists.reduce((acc, list) => {
    list.cards.forEach((card) => {
      acc[card.category] = (acc[card.category] || 0) + 1
    })
    return acc
  }, {} as Record<string, number>)

  // Project status and ETA
  const projectStatus = completionPercentage >= 80 ? 'on-track' : completionPercentage >= 60 ? 'at-risk' : 'behind'
  const estimatedCompletion = new Date(Date.now() + (totalTasks - completedTasks) * 2 * 24 * 60 * 60 * 1000) // Rough estimate: 2 days per task

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsRefreshing(false)
  }

  return (
    <div className="space-y-6 pb-8">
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
          <ArrowPathIcon className={`h-5 w-5 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Project Status & ETA */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <h2 className="text-lg font-semibold text-gray-900">Project Status</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center space-x-3 mb-3">
                <div
                  className={`h-3 w-3 rounded-full ${
                    projectStatus === 'on-track'
                      ? 'bg-green-500'
                      : projectStatus === 'at-risk'
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }`}
                />
                <span className="text-sm font-medium text-gray-700">Status</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 capitalize">{projectStatus.replace('-', ' ')}</p>
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <CalendarIcon className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Estimated Completion</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{formatDate(estimatedCompletion)}</p>
              <p className="text-xs text-gray-500 mt-1">
                {Math.ceil((estimatedCompletion.getTime() - Date.now()) / (1000 * 60 * 60 * 24))} days remaining
              </p>
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <ChartBarIcon className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Overall Progress</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{completionPercentage}%</p>
              <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    projectStatus === 'on-track'
                      ? 'bg-green-500'
                      : projectStatus === 'at-risk'
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  }`}
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Task Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Completed</span>
            <CheckCircleIcon className="h-5 w-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{completedTasks}</p>
          <p className="text-xs text-gray-500 mt-1">of {totalTasks} total tasks</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">In Progress</span>
            <ClockIcon className="h-5 w-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{inProgressTasks}</p>
          <p className="text-xs text-gray-500 mt-1">actively being worked on</p>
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
            <span className="text-sm font-medium text-gray-600">To Do</span>
            <ClockIcon className="h-5 w-5 text-gray-400" />
          </div>
          <p className="text-3xl font-bold text-gray-900">{todoTasks}</p>
          <p className="text-xs text-gray-500 mt-1">pending tasks</p>
        </div>
      </div>

      {/* Progress Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Progress Chart */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <h2 className="text-lg font-semibold text-gray-900">Progress Breakdown</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Done</span>
                  <span className="text-sm font-semibold text-gray-900">{completedTasks}</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 transition-all duration-500"
                    style={{ width: `${(completedTasks / totalTasks) * 100}%` }}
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
                    style={{ width: `${(inProgressTasks / totalTasks) * 100}%` }}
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
                    style={{ width: `${(testingTasks / totalTasks) * 100}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">To Do</span>
                  <span className="text-sm font-semibold text-gray-900">{todoTasks}</span>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gray-400 transition-all duration-500"
                    style={{ width: `${(todoTasks / totalTasks) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tasks by Category */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <h2 className="text-lg font-semibold text-gray-900">Tasks by Category</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {Object.entries(tasksByCategory).map(([category, count]) => {
                const categoryLabels: Record<string, string> = {
                  feature: 'Features',
                  enhancement: 'Enhancements',
                  fix: 'Fixes',
                  design: 'Design',
                  content: 'Content',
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
                        style={{ width: `${(count / totalTasks) * 100}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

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
          <div className="p-6 space-y-4">
            {blockers.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No blockers at this time</p>
            ) : (
              blockers.map((blocker) => (
                <div key={blocker.id} className="border-l-4 border-red-400 pl-4 py-2">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="text-sm font-semibold text-gray-900">{blocker.title}</h3>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getSeverityColor(blocker.severity)}`}
                    >
                      {blocker.severity}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{blocker.description}</p>
                  {blocker.relatedTask && (
                    <p className="text-xs text-gray-500 mt-2">Related to task #{blocker.relatedTask}</p>
                  )}
                </div>
              ))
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
          <div className="p-6 space-y-4">
            {risks.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No identified risks</p>
            ) : (
              risks.map((risk) => (
                <div key={risk.id} className="border-l-4 border-orange-400 pl-4 py-2">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="text-sm font-semibold text-gray-900">{risk.title}</h3>
                    <div className="flex items-center space-x-1">
                      <span className={`text-xs font-medium ${getImpactColor(risk.impact)}`}>
                        Impact: {risk.impact}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{risk.description}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Probability: <span className="font-medium capitalize">{risk.probability}</span>
                  </p>
                </div>
              ))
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
            {notes.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No notes yet</p>
            ) : (
              notes.map((note) => (
                <div
                  key={note.id}
                  className={`border-l-4 pl-4 py-2 ${
                    note.type === 'warning'
                      ? 'border-yellow-400'
                      : note.type === 'success'
                      ? 'border-green-400'
                      : 'border-blue-400'
                  }`}
                >
                  <p className="text-xs text-gray-900">{note.content}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-500">{note.author}</span>
                    <span className="text-xs text-gray-400">{formatTimeAgo(note.timestamp)}</span>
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
          {activity.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-gray-500">No recent activity</p>
            </div>
          ) : (
            activity.map((item) => {
              const getActivityIcon = () => {
                switch (item.type) {
                  case 'task_completed':
                    return <CheckCircleIcon className="h-5 w-5 text-green-500" />
                  case 'task_created':
                    return <ClockIcon className="h-5 w-5 text-blue-500" />
                  case 'task_updated':
                    return <ArrowTrendingUpIcon className="h-5 w-5 text-purple-500" />
                  case 'blocker_added':
                    return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />
                  case 'note_added':
                    return <InformationCircleIcon className="h-5 w-5 text-gray-500" />
                  default:
                    return <ClockIcon className="h-5 w-5 text-gray-400" />
                }
              }
              return (
                <div key={item.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-0.5">{getActivityIcon()}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{item.action}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <UserIcon className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-500">{item.user}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">{formatTimeAgo(item.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
