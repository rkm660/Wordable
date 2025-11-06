import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { XMarkIcon } from '@heroicons/react/24/outline'

export default function NewProject() {
  const navigate = useNavigate()
  const location = useLocation()
  const isDefaultFlow = location.state?.isDefaultFlow || false
  
  const [formData, setFormData] = useState({
    projectName: '',
    projectDescription: '',
    requirements: '',
    halfBakedProjectLink: '',
    launchDeadline: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement project creation logic
    console.log('Project data:', formData)
    // Navigate back after creation
    navigate('/overview')
  }

  const handleCancel = () => {
    if (isDefaultFlow) {
      // If this is the default flow (no projects), don't allow cancel
      return
    }
    navigate('/overview')
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-2xl px-6 py-12 sm:px-8">
        {!isDefaultFlow && (
          <button
            onClick={handleCancel}
            className="mb-8 flex items-center text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            <XMarkIcon className="h-4 w-4 mr-1" />
            Cancel
          </button>
        )}

        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-2">
            {isDefaultFlow ? 'Create your first project' : 'New Project'}
          </h1>
          <p className="text-gray-600">
            {isDefaultFlow 
              ? 'Get started by creating your first project' 
              : 'Fill in the details below to create a new project'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Project Name */}
          <div>
            <label htmlFor="projectName" className="block text-sm font-medium text-gray-900 mb-1.5">
              Project Name
            </label>
            <input
              type="text"
              name="projectName"
              id="projectName"
              required
              value={formData.projectName}
              onChange={handleChange}
              className="block w-full rounded-lg border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm px-4 py-2.5 border"
              placeholder="My Awesome Project"
            />
          </div>

          {/* Project Description */}
          <div>
            <label htmlFor="projectDescription" className="block text-sm font-medium text-gray-900 mb-1.5">
              Project Description
            </label>
            <textarea
              name="projectDescription"
              id="projectDescription"
              rows={3}
              required
              value={formData.projectDescription}
              onChange={handleChange}
              className="block w-full rounded-lg border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm px-4 py-2.5 border resize-none"
              placeholder="A brief description of what this project is about"
            />
          </div>

          {/* Requirements */}
          <div>
            <label htmlFor="requirements" className="block text-sm font-medium text-gray-900 mb-1.5">
              Requirements
            </label>
            <textarea
              name="requirements"
              id="requirements"
              rows={5}
              required
              value={formData.requirements}
              onChange={handleChange}
              className="block w-full rounded-lg border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm px-4 py-2.5 border resize-none"
              placeholder="List the key requirements and features for this project"
            />
          </div>

          {/* Link to Half Baked Project */}
          <div>
            <label htmlFor="halfBakedProjectLink" className="block text-sm font-medium text-gray-900 mb-1.5">
              Link to Half Baked Project <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="url"
              name="halfBakedProjectLink"
              id="halfBakedProjectLink"
              value={formData.halfBakedProjectLink}
              onChange={handleChange}
              className="block w-full rounded-lg border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm px-4 py-2.5 border"
              placeholder="https://example.com/project"
            />
          </div>

          {/* Launch Deadline */}
          <div>
            <label htmlFor="launchDeadline" className="block text-sm font-medium text-gray-900 mb-1.5">
              Launch Deadline
            </label>
            <input
              type="date"
              name="launchDeadline"
              id="launchDeadline"
              required
              value={formData.launchDeadline}
              onChange={handleChange}
              className="block w-full rounded-lg border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-1 focus:ring-primary-500 text-sm px-4 py-2.5 border"
            />
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
            {!isDefaultFlow && (
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            >
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

