import { useState } from 'react'
import { ArrowPathIcon } from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

interface Card {
  id: string
  title: string
  description?: string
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
      { id: '1', title: 'Implement user authentication', description: 'Set up JWT tokens and login flow' },
      { id: '2', title: 'Design database schema', description: 'Create ERD and define all tables' },
      { id: '3', title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated deployments' },
      { id: '4', title: 'Create API documentation', description: 'Write OpenAPI specs for all endpoints' },
      { id: '5', title: 'Build landing page', description: 'Design and implement homepage with hero section' },
      { id: '6', title: 'Implement file upload feature', description: 'Allow users to upload images and documents' },
      { id: '7', title: 'Add email notifications', description: 'Integrate SendGrid for transactional emails' },
      { id: '8', title: 'Create admin dashboard', description: 'Build interface for managing users and content' },
      { id: '9', title: 'Implement search functionality', description: 'Add full-text search across all content' },
      { id: '10', title: 'Set up error tracking', description: 'Configure Sentry for production error monitoring' },
      { id: '11', title: 'Design mobile responsive layout', description: 'Ensure all pages work on mobile devices' },
      { id: '12', title: 'Add user profile pages', description: 'Create profile view and edit functionality' },
      { id: '13', title: 'Implement payment integration', description: 'Set up Stripe for subscription payments' },
      { id: '14', title: 'Create onboarding flow', description: 'Build welcome tutorial for new users' },
    ],
  },
  {
    id: 'in-progress',
    name: 'In Progress',
    cards: [
      { id: '15', title: 'Build REST API endpoints', description: 'Create CRUD operations for main resources' },
      { id: '16', title: 'Implement real-time chat', description: 'Add WebSocket support for messaging' },
      { id: '17', title: 'Create data export feature', description: 'Allow users to download their data as CSV' },
      { id: '18', title: 'Build analytics dashboard', description: 'Show usage statistics and metrics' },
      { id: '19', title: 'Implement rate limiting', description: 'Add API throttling to prevent abuse' },
    ],
  },
  {
    id: 'testing',
    name: 'Testing',
    cards: [
      { id: '20', title: 'Write unit tests', description: 'Add Jest tests for all utility functions' },
      { id: '21', title: 'Integration testing', description: 'Test API endpoints with real database' },
      { id: '22', title: 'E2E testing setup', description: 'Configure Playwright for browser testing' },
      { id: '23', title: 'Performance testing', description: 'Load test API endpoints under stress' },
      { id: '24', title: 'Security audit', description: 'Review code for vulnerabilities and best practices' },
      { id: '25', title: 'Accessibility testing', description: 'Ensure WCAG compliance for all pages' },
    ],
  },
  {
    id: 'done',
    name: 'Done',
    cards: [
      { id: '26', title: 'Project initialization', description: 'Set up repository and basic project structure' },
      { id: '27', title: 'Environment configuration', description: 'Configure dev, staging, and production environments' },
      { id: '28', title: 'Initial design mockups', description: 'Created wireframes for all major features' },
      { id: '29', title: 'Database setup', description: 'Created initial migrations and seed data' },
      { id: '30', title: 'Deployment pipeline', description: 'Set up automated deployments to production' },
      { id: '31', title: 'Logo and branding', description: 'Finalized company logo and color scheme' },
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
      duration: 2000,
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Tasks</h1>
          <p className="mt-1 text-sm text-gray-500">
            Follow along as your engineer works on your project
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

      <div className="h-[calc(100vh-3rem)]">
        <div className="flex gap-4 h-full overflow-x-auto pb-4">
        {lists.map((list) => (
          <div
            key={list.id}
            className="w-72 bg-gray-100 rounded-lg p-4 flex flex-col flex-shrink-0"
          >
            <h2 className="text-sm font-semibold text-gray-900 mb-4">{list.name}</h2>
            <div className="flex-1 overflow-y-auto space-y-2">
              {list.cards.map((card) => (
                <div
                  key={card.id}
                  className="bg-white rounded-lg p-3 shadow-sm"
                >
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="text-sm font-medium text-gray-900">{card.title}</h3>
                    <span className="text-xs text-gray-400 font-mono ml-2 flex-shrink-0">#{card.id}</span>
                  </div>
                  {card.description && (
                    <p className="text-xs text-gray-500 mt-1">{card.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
        </div>
      </div>
    </div>
  )
}
