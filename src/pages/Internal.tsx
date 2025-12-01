import { useState } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { useProject } from '../contexts/ProjectContext'
import { API_BASE_URL } from '../utils/constants'
import toast from 'react-hot-toast'
import { supabase } from '../lib/supabaseClient'
import {
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline'

const ENGINEER_ID = 'google-oauth2|115337292076247507723'

export default function Internal() {
  const { getAccessTokenSilently } = useAuth0()
  const { selectedProject } = useProject()

  // Form states
  const [blockerForm, setBlockerForm] = useState({ name: '', description: '', impact: 'Medium' })
  const [noteForm, setNoteForm] = useState({ name: '', author: '' })
  const [riskForm, setRiskForm] = useState({ name: '', description: '', impact: 'Medium', probability: 'Medium' })
  const [activityForm, setActivityForm] = useState({ name: '', author: '' })
  const [notificationForm, setNotificationForm] = useState({ message: '' })
  const [messageForm, setMessageForm] = useState({ message: '' })

  // Loading states
  const [loading, setLoading] = useState<Record<string, boolean>>({})

  const setFormLoading = (formName: string, value: boolean) => {
    setLoading(prev => ({ ...prev, [formName]: value }))
  }

  const handleCreateBlocker = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProject?.id) {
      toast.error('Please select a project')
      return
    }

    setFormLoading('blocker', true)
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/blockers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: blockerForm.name,
          description: blockerForm.description,
          impact: blockerForm.impact,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || error.message || 'Failed to create blocker')
      }

      toast.success('Blocker created successfully')
      setBlockerForm({ name: '', description: '', impact: 'Medium' })
    } catch (error) {
      console.error('Error creating blocker:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to create blocker')
    } finally {
      setFormLoading('blocker', false)
    }
  }

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProject?.id) {
      toast.error('Please select a project')
      return
    }

    setFormLoading('note', true)
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: noteForm.name,
          author: noteForm.author,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || error.message || 'Failed to create note')
      }

      toast.success('Note created successfully')
      setNoteForm({ name: '', author: '' })
    } catch (error) {
      console.error('Error creating note:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to create note')
    } finally {
      setFormLoading('note', false)
    }
  }

  const handleCreateRisk = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProject?.id) {
      toast.error('Please select a project')
      return
    }

    setFormLoading('risk', true)
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/risks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: riskForm.name,
          description: riskForm.description,
          impact: riskForm.impact,
          probability: riskForm.probability,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || error.message || 'Failed to create risk')
      }

      toast.success('Risk created successfully')
      setRiskForm({ name: '', description: '', impact: 'Medium', probability: 'Medium' })
    } catch (error) {
      console.error('Error creating risk:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to create risk')
    } finally {
      setFormLoading('risk', false)
    }
  }

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProject?.id) {
      toast.error('Please select a project')
      return
    }

    setFormLoading('activity', true)
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: activityForm.name,
          author: activityForm.author,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || error.message || 'Failed to create activity')
      }

      toast.success('Activity created successfully')
      setActivityForm({ name: '', author: '' })
    } catch (error) {
      console.error('Error creating activity:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to create activity')
    } finally {
      setFormLoading('activity', false)
    }
  }

  const handleCreateNotification = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProject?.id) {
      toast.error('Please select a project')
      return
    }

    setFormLoading('notification', true)
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/notifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          message: notificationForm.message,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || error.message || 'Failed to create notification')
      }

      toast.success('Notification created successfully')
      setNotificationForm({ message: '' })
    } catch (error) {
      console.error('Error creating notification:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to create notification')
    } finally {
      setFormLoading('notification', false)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProject?.id) {
      toast.error('Please select a project')
      return
    }

    setFormLoading('message', true)
    try {
      // Get the project to retrieve owner_id
      const { data: project, error: projectError } = await supabase
        .from('Project')
        .select('id, owner_id, name')
        .eq('id', selectedProject.id)
        .single()

      if (projectError || !project) {
        throw new Error('Failed to fetch project')
      }

      // Send message from engineer to project owner
      const { data: message, error: messageError } = await supabase
        .from('Message')
        .insert({
          message: messageForm.message,
          project_id: selectedProject.id,
          sender_id: ENGINEER_ID,
          recipient_id: project.owner_id,
        })
        .select()
        .single()

      if (messageError) {
        throw new Error(messageError.message || 'Failed to send message')
      }

      toast.success('Message sent successfully')
      setMessageForm({ message: '' })
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to send message')
    } finally {
      setFormLoading('message', false)
    }
  }

  const FormSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">{title}</h2>
      {children}
    </div>
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Internal Tools</h1>
        <p className="mt-1 text-sm text-gray-500">
          Seed data for project: <span className="font-medium">{selectedProject?.name || 'No project selected'}</span>
        </p>
      </div>

      {!selectedProject && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-800">Please select a project from the sidebar to use these tools.</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Blocker */}
        <FormSection title="Add Blocker">
          <form onSubmit={handleCreateBlocker} className="space-y-4">
            <div>
              <label htmlFor="blocker-name" className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                id="blocker-name"
                type="text"
                required
                value={blockerForm.name}
                onChange={(e) => setBlockerForm({ ...blockerForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., Third-party API rate limits"
              />
            </div>
            <div>
              <label htmlFor="blocker-description" className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                id="blocker-description"
                required
                value={blockerForm.description}
                onChange={(e) => setBlockerForm({ ...blockerForm, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Describe the blocker..."
              />
            </div>
            <div>
              <label htmlFor="blocker-impact" className="block text-sm font-medium text-gray-700 mb-1">
                Impact
              </label>
              <select
                id="blocker-impact"
                value={blockerForm.impact}
                onChange={(e) => setBlockerForm({ ...blockerForm, impact: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading.blocker || !selectedProject}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
            >
              {loading.blocker ? 'Creating...' : 'Create Blocker'}
            </button>
          </form>
        </FormSection>

        {/* Add Note */}
        <FormSection title="Add Note">
          <form onSubmit={handleCreateNote} className="space-y-4">
            <div>
              <label htmlFor="note-name" className="block text-sm font-medium text-gray-700 mb-1">
                Note
              </label>
              <textarea
                id="note-name"
                required
                value={noteForm.name}
                onChange={(e) => setNoteForm({ ...noteForm, name: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., Consider adding two-factor authentication in Phase 2"
              />
            </div>
            <div>
              <label htmlFor="note-author" className="block text-sm font-medium text-gray-700 mb-1">
                Author
              </label>
              <input
                id="note-author"
                type="text"
                required
                value={noteForm.author}
                onChange={(e) => setNoteForm({ ...noteForm, author: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., Sarah M."
              />
            </div>
            <button
              type="submit"
              disabled={loading.note || !selectedProject}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
            >
              {loading.note ? 'Creating...' : 'Create Note'}
            </button>
          </form>
        </FormSection>

        {/* Add Risk */}
        <FormSection title="Add Risk">
          <form onSubmit={handleCreateRisk} className="space-y-4">
            <div>
              <label htmlFor="risk-name" className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                id="risk-name"
                type="text"
                required
                value={riskForm.name}
                onChange={(e) => setRiskForm({ ...riskForm, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., Scope creep in authentication"
              />
            </div>
            <div>
              <label htmlFor="risk-description" className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                id="risk-description"
                required
                value={riskForm.description}
                onChange={(e) => setRiskForm({ ...riskForm, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Describe the risk..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="risk-impact" className="block text-sm font-medium text-gray-700 mb-1">
                  Impact
                </label>
                <select
                  id="risk-impact"
                  value={riskForm.impact}
                  onChange={(e) => setRiskForm({ ...riskForm, impact: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div>
                <label htmlFor="risk-probability" className="block text-sm font-medium text-gray-700 mb-1">
                  Probability
                </label>
                <select
                  id="risk-probability"
                  value={riskForm.probability}
                  onChange={(e) => setRiskForm({ ...riskForm, probability: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading.risk || !selectedProject}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
            >
              {loading.risk ? 'Creating...' : 'Create Risk'}
            </button>
          </form>
        </FormSection>

        {/* Add Activity */}
        <FormSection title="Add Activity">
          <form onSubmit={handleCreateActivity} className="space-y-4">
            <div>
              <label htmlFor="activity-name" className="block text-sm font-medium text-gray-700 mb-1">
                Activity
              </label>
              <textarea
                id="activity-name"
                required
                value={activityForm.name}
                onChange={(e) => setActivityForm({ ...activityForm, name: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., Completed task: Database setup"
              />
            </div>
            <div>
              <label htmlFor="activity-author" className="block text-sm font-medium text-gray-700 mb-1">
                Author
              </label>
              <input
                id="activity-author"
                type="text"
                required
                value={activityForm.author}
                onChange={(e) => setActivityForm({ ...activityForm, author: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., Sarah M."
              />
            </div>
            <button
              type="submit"
              disabled={loading.activity || !selectedProject}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
            >
              {loading.activity ? 'Creating...' : 'Create Activity'}
            </button>
          </form>
        </FormSection>

        {/* Add Notification */}
        <FormSection title="Add Notification">
          <form onSubmit={handleCreateNotification} className="space-y-4">
            <div>
              <label htmlFor="notification-message" className="block text-sm font-medium text-gray-700 mb-1">
                Message
              </label>
              <textarea
                id="notification-message"
                required
                value={notificationForm.message}
                onChange={(e) => setNotificationForm({ ...notificationForm, message: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., New message in project chat"
              />
            </div>
            <button
              type="submit"
              disabled={loading.notification || !selectedProject}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
            >
              {loading.notification ? 'Creating...' : 'Create Notification'}
            </button>
          </form>
        </FormSection>

        {/* Send Engineer Message */}
        <FormSection title="Send Engineer Message">
          <form onSubmit={handleSendMessage} className="space-y-4">
            <div>
              <label htmlFor="message-text" className="block text-sm font-medium text-gray-700 mb-1">
                Message
              </label>
              <textarea
                id="message-text"
                required
                value={messageForm.message}
                onChange={(e) => setMessageForm({ ...messageForm, message: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., Hello! I've reviewed your project and it looks great!"
              />
            </div>
            <button
              type="submit"
              disabled={loading.message || !selectedProject}
              className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
            >
              {loading.message ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </FormSection>
      </div>
    </div>
  )
}

