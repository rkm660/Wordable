import { useState, useEffect, useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import {
  RocketLaunchIcon,
  EyeIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  TagIcon,
  CalendarIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'
import { useProject } from '../contexts/ProjectContext'
import { XMarkIcon } from '@heroicons/react/24/outline'

interface ApiRelease {
  id: number
  project_id: number
  version: string
  environment: string
  status: string
  release_notes: string
  created_at: string
  updated_at?: string
}

interface ApiReleasesResponse {
  success: boolean
  count?: number
  releases?: ApiRelease[]
  detail?: string
}

interface Release {
  id: string
  version: string
  status: 'live' | 'preview' | 'draft' | 'failed' | 'expired'
  releaseDate: Date
  description: string
  releaseNotes: string[]
  deployedBy: string
  environment: 'production' | 'staging' | 'preview'
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

// Map API status to UI status
const mapApiStatusToUI = (apiStatus: string): Release['status'] => {
  const normalized = apiStatus.toLowerCase()
  if (normalized === 'live' || normalized === 'deployed') return 'live'
  if (normalized === 'draft') return 'draft'
  if (normalized === 'previous') return 'expired'
  if (normalized === 'failed' || normalized === 'error') return 'failed'
  if (normalized === 'preview' || normalized === 'staging') return 'preview'
  return 'expired'
}

// Format API release to UI release
const formatRelease = (apiRelease: ApiRelease): Release => {
  // Parse release notes - comma-delimited
  const releaseNotes = apiRelease.release_notes
    ? apiRelease.release_notes
        .split(',')
        .map((note) => note.trim())
        .filter((note) => note.length > 0)
    : []

  return {
    id: apiRelease.id.toString(),
    version: apiRelease.version,
    status: mapApiStatusToUI(apiRelease.status),
    releaseDate: new Date(apiRelease.created_at),
    description: releaseNotes[0] || 'Release notes',
    releaseNotes: releaseNotes.length > 0 ? releaseNotes : ['No release notes'],
    deployedBy: 'System',
    environment: (apiRelease.environment as 'production' | 'staging' | 'preview') || 'production',
  }
}

// Mock releases data
const mockReleases: Release[] = [
  {
    id: '1',
    version: 'v2.1.0',
    status: 'live',
    releaseDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    description: 'Major feature update with improved performance and new dashboard',
    releaseNotes: [
      'Added new analytics dashboard with real-time metrics',
      'Improved page load times by 40%',
      'Enhanced mobile responsiveness',
      'Fixed critical bug in authentication flow',
      'Updated dependencies for security patches',
    ],
    deployedBy: 'Rahul M.',
    environment: 'production',
  },
  {
    id: '2',
    version: 'v2.0.5',
    status: 'expired',
    releaseDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    description: 'Bug fixes and minor improvements',
    releaseNotes: [
      'Fixed issue with file uploads',
      'Improved error handling in chat',
      'Updated UI components',
    ],
    deployedBy: 'Rahul M.',
    environment: 'production',
  },
  {
    id: '3',
    version: 'v2.0.4',
    status: 'expired',
    releaseDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    description: 'Security updates and performance optimizations',
    releaseNotes: [
      'Security patches applied',
      'Database query optimizations',
      'Improved caching strategy',
    ],
    deployedBy: 'Rahul M.',
    environment: 'production',
  },
  {
    id: '4',
    version: 'v2.0.3',
    status: 'expired',
    releaseDate: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
    description: 'Initial release of version 2.0',
    releaseNotes: [
      'Complete UI redesign',
      'New task management system',
      'Enhanced file sharing capabilities',
      'Improved chat interface',
    ],
    deployedBy: 'Rahul M.',
    environment: 'production',
  },
  {
    id: '5',
    version: 'v1.9.2',
    status: 'expired',
    releaseDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    description: 'Legacy version',
    releaseNotes: ['Final release of v1.x series'],
    deployedBy: 'Rahul M.',
    environment: 'production',
  },
]

function formatDate(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function getStatusIcon(status: Release['status']) {
  switch (status) {
    case 'live':
      return <CheckCircleIcon className="h-5 w-5 text-green-500" />
    case 'preview':
      return <EyeIcon className="h-5 w-5 text-blue-500" />
    case 'draft':
      return <ClockIcon className="h-5 w-5 text-yellow-500" />
    case 'failed':
      return <XCircleIcon className="h-5 w-5 text-red-500" />
    case 'expired':
      return <ClockIcon className="h-5 w-5 text-gray-400" />
  }
}

function getStatusBadge(status: Release['status']) {
  const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium'
  switch (status) {
    case 'live':
      return `${baseClasses} bg-green-100 text-green-800`
    case 'preview':
      return `${baseClasses} bg-blue-100 text-blue-800`
    case 'draft':
      return `${baseClasses} bg-yellow-100 text-yellow-800`
    case 'failed':
      return `${baseClasses} bg-red-100 text-red-800`
    case 'expired':
      return `${baseClasses} bg-gray-100 text-gray-600`
  }
}

function getStatusLabel(status: Release['status']) {
  switch (status) {
    case 'live':
      return 'Live'
    case 'preview':
      return 'Preview'
    case 'draft':
      return 'Draft'
    case 'failed':
      return 'Failed'
    case 'expired':
      return 'Previous'
  }
}

export default function Releases() {
  const { getAccessTokenSilently } = useAuth0()
  const { selectedProject } = useProject()
  const [releases, setReleases] = useState<Release[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [isGoingLive, setIsGoingLive] = useState(false)
  const [expandedRelease, setExpandedRelease] = useState<string | null>(null)

  const fetchReleases = useCallback(async () => {
    if (!selectedProject?.id) {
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

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/releases?limit=10`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      const data: ApiReleasesResponse = await response.json()

      if (!response.ok) {
        throw new Error('Failed to fetch releases')
      }

      if (data.success && data.releases) {
        const formattedReleases = data.releases.map(formatRelease)
        setReleases(formattedReleases)
      }
    } catch (err) {
      console.error('Error fetching releases:', err)
      toast.error('Failed to load releases. Please try again.', {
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
        icon: <XMarkIcon className="h-5 w-5 text-red-600" />,
      })
      setReleases([])
    } finally {
      setIsLoading(false)
    }
  }, [selectedProject?.id, getAccessTokenSilently])

  useEffect(() => {
    fetchReleases()
  }, [fetchReleases])

  const handlePreview = async () => {
    setIsPreviewing(true)
    // Simulate preview deployment
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsPreviewing(false)
    toast.success('Preview environment deployed', {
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
    window.open('https://preview.lively.app', '_blank')
  }

  const handleGoLive = async () => {
    if (!confirm('Are you sure you want to deploy this version to production?')) {
      return
    }

    setIsGoingLive(true)
    // Simulate production deployment
    await new Promise((resolve) => setTimeout(resolve, 3000))
    setIsGoingLive(false)
    toast.success('Release deployed to production', {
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
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Releases</h1>
        <p className="mt-1 text-sm text-gray-500">
          View all releases and their deployment status
        </p>
      </div>

      {/* Releases List */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-gray-400 border-r-transparent"></div>
            <p className="text-sm text-gray-500 mt-2">Loading releases...</p>
          </div>
        ) : releases.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-gray-500">No releases yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {releases.map((release) => (
            <div key={release.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    {getStatusIcon(release.status)}
                    <div className="flex items-center space-x-2">
                      <span className="text-lg font-mono font-semibold text-gray-900">
                        {release.version}
                      </span>
                      <span className={getStatusBadge(release.status)}>{getStatusLabel(release.status)}</span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-700 mb-3">{release.description}</p>

                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <CalendarIcon className="h-4 w-4" />
                      <span>{formatDate(release.releaseDate)}</span>
                    </div>
                    <span>•</span>
                    <span>Deployed by {release.deployedBy}</span>
                    <span>•</span>
                    <span className="capitalize">{release.environment}</span>
                  </div>

                  {expandedRelease === release.id && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center space-x-1">
                        <DocumentTextIcon className="h-4 w-4" />
                        <span>Release Notes</span>
                      </h4>
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                        {release.releaseNotes.map((note, index) => (
                          <li key={index}>{note}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="ml-4 flex items-center space-x-2">
                  <button
                    onClick={() =>
                      setExpandedRelease(expandedRelease === release.id ? null : release.id)
                    }
                    className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                    title={expandedRelease === release.id ? 'Hide details' : 'Show details'}
                  >
                    <DocumentTextIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
