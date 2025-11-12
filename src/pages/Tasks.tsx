import { useState } from 'react'
import { ArrowPathIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

type CardCategory = 'feature' | 'enhancement' | 'fix' | 'design' | 'content'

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
    label: 'New Feature'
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
  content: {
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

// Mock data - will be replaced with Trello API data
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

export default function Tasks() {
  const [lists, setLists] = useState<List[]>(mockLists)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = async () => {
    setIsRefreshing(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // In real implementation, fetch from Trello API here
    // For now, just reset the lists
    setLists(mockLists)
    
    setIsRefreshing(false)
    toast.success('Tasks refreshed successfully', {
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

      <div className="h-[calc(100vh-3rem)]">
        <div className="flex gap-4 h-full pb-4">
        {lists.map((list) => (
          <div
            key={list.id}
            className="flex-1 bg-gray-100 rounded-lg p-4 flex flex-col min-w-0"
          >
            <h2 className="text-sm font-semibold text-gray-900 mb-4">{list.name}</h2>
            <div className="flex-1 overflow-y-auto space-y-2">
              {list.cards.map((card) => {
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
              })}
            </div>
          </div>
        ))}
        </div>
      </div>
    </div>
  )
}
