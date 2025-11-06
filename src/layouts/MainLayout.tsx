import { Fragment, useState, useEffect, useRef } from 'react'
import { Outlet, NavLink, Link } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import { Menu, Transition } from '@headlessui/react'
import { toast, Toaster } from 'react-hot-toast'
import {
  Cog6ToothIcon,
  UserCircleIcon,
  Bars3Icon,
  XMarkIcon,
  QuestionMarkCircleIcon,
  FolderIcon,
  PuzzlePieceIcon,
  ChevronDownIcon,
  PlusIcon,
  Squares2X2Icon,
  ChatBubbleLeftRightIcon,
  ClipboardDocumentListIcon,
  RocketLaunchIcon,
  FolderOpenIcon,
  EyeIcon,
  CircleStackIcon,
  SunIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline'
import SupportTicketModal from '../components/SupportTicketModal'

const navigation = [
  { name: 'Overview', to: '/overview', icon: Squares2X2Icon },
  { name: 'Chat', to: '/chat', icon: ChatBubbleLeftRightIcon },
  { name: 'Tasks', to: '/tasks', icon: ClipboardDocumentListIcon },
  { name: 'Files', to: '/files', icon: FolderOpenIcon },
  { name: 'Data', to: '/data', icon: CircleStackIcon },
  { name: 'Monitoring', to: '/monitoring', icon: EyeIcon },
  { name: 'Releases', to: '/releases', icon: RocketLaunchIcon },
  { name: 'Integrations', to: '/integrations', icon: PuzzlePieceIcon },
  { name: 'Settings', to: '/account', icon: Cog6ToothIcon },
]

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ')
}

// Mock projects data - replace with actual API call
const mockProjects = [
  { id: '1', name: 'Project Alpha' },
  { id: '2', name: 'Project Beta' },
  { id: '3', name: 'Project Gamma' },
]

export default function MainLayout() {
  const { user, logout } = useAuth0()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMobileView, setIsMobileView] = useState(false)
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState(mockProjects[0])
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [theme, setTheme] = useState('Light')
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false)
  const [projectFormData, setProjectFormData] = useState({
    projectName: '',
    projectDescription: '',
    requirements: '',
    halfBakedProjectLink: '',
    launchDeadline: '',
  })
  
  // Update selected project when switching
  const handleProjectChange = (project: typeof mockProjects[0]) => {
    setSelectedProject(project)
  }

  // Unified upload handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const files = Array.from(e.dataTransfer.files)
    
    if (files.length > 0) {
      setUploadedFiles(prev => [...prev, ...files])
      toast.success(`${files.length} file(s) uploaded successfully!`, {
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
      })
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    
    if (files.length > 0) {
      setUploadedFiles(prev => [...prev, ...files])
      toast.success(`${files.length} file(s) uploaded successfully!`, {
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
      })
      
      // Reset input value
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  // Project form handlers
  const handleProjectFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setProjectFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement project creation logic
    console.log('Project data:', projectFormData)
    toast.success('Project created successfully!', {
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
    })
    setIsNewProjectOpen(false)
    // Reset form
    setProjectFormData({
      projectName: '',
      projectDescription: '',
      requirements: '',
      halfBakedProjectLink: '',
      launchDeadline: '',
    })
  }

  const handleProjectCancel = () => {
    setIsNewProjectOpen(false)
    // Reset form
    setProjectFormData({
      projectName: '',
      projectDescription: '',
      requirements: '',
      halfBakedProjectLink: '',
      launchDeadline: '',
    })
  }

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerWidth < 768 // md breakpoint
      setIsMobileView(isMobile)
      if (!isMobile) {
        setIsMobileMenuOpen(false)
      }
    }

    // Set initial value
    handleResize()

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div className="min-h-screen bg-gray-100">
      <Toaster 
        position="top-right"
        toastOptions={{
          success: {
            iconTheme: {
              primary: '#16a34a',
              secondary: '#ffffff',
            },
          },
        }}
      />
      {/* Header */}
      <header className={classNames(
        "fixed top-0 z-40 flex h-14 w-full items-center justify-between border-b border-gray-200 bg-white px-4",
        isMobileView ? "" : "pl-6"
      )}>
        <div className="flex items-center gap-4">
          {isMobileView ? (
            <button
              type="button"
              className="bg-white text-gray-500 hover:text-gray-600"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <span className="sr-only">Toggle sidebar</span>
              {isMobileMenuOpen ? (
                <XMarkIcon className="h-6 w-6" />
              ) : (
                <Bars3Icon className="h-6 w-6" />
              )}
            </button>
          ) : (
            <Link to="/account" className="flex items-center">
              <img src="/logo.svg" alt="Lively" className="h-12 w-auto" />
            </Link>
          )}
        </div>

        <Menu as="div" className="relative">
          <div>
            <Menu.Button className="flex items-center rounded-full bg-white text-sm">
              <span className="sr-only">Open user menu</span>
              {user?.picture ? (
                <img
                  className="h-7 w-7 rounded-full"
                  src={user.picture}
                  alt={user?.name || 'User avatar'}
                />
              ) : (
                <UserCircleIcon className="h-7 w-7 text-gray-400" />
              )}
            </Menu.Button>
          </div>
          <Transition
            as={Fragment}
            enter="transition ease-out duration-200"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          >
            <Menu.Items className="absolute right-0 z-10 mt-2 w-64 origin-top-right rounded-md bg-white py-3 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
              {/* User Info Section */}
              <div className="px-4 pb-3">
                <div className="flex items-center gap-3">
                  {user?.picture ? (
                    <img
                      className="h-10 w-10 rounded-full"
                      src={user.picture}
                      alt={user?.name || 'User avatar'}
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-500 text-sm font-medium text-white">
                      {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {user?.name || 'User'}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {user?.email || ''}
                    </p>
                  </div>
                </div>
              </div>

              {/* Separator */}
              <div className="border-t border-gray-200 my-2"></div>

              {/* Theme Selector */}
              <div className="px-4 py-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm text-gray-700">Theme</label>
                  <Menu as="div" className="relative">
                    <Menu.Button className="flex items-center gap-2 rounded-md border border-primary-500 bg-white px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1">
                      <SunIcon className="h-4 w-4" />
                      <span>{theme}</span>
                      <ChevronDownIcon className="h-3 w-3" />
                    </Menu.Button>
                    <Transition
                      as={Fragment}
                      enter="transition ease-out duration-100"
                      enterFrom="transform opacity-0 scale-95"
                      enterTo="transform opacity-100 scale-100"
                      leave="transition ease-in duration-75"
                      leaveFrom="transform opacity-100 scale-100"
                      leaveTo="transform opacity-0 scale-95"
                    >
                      <Menu.Items className="absolute right-0 z-20 mt-1 w-32 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                        <Menu.Item>
                          {({ active }) => (
                            <button
                              onClick={() => setTheme('Light')}
                              className={classNames(
                                active ? 'bg-gray-100' : '',
                                theme === 'Light' ? 'bg-primary-50 text-primary-600' : 'text-gray-700',
                                'flex w-full items-center gap-2 px-3 py-2 text-sm'
                              )}
                            >
                              <SunIcon className="h-4 w-4" />
                              <span>Light</span>
                            </button>
                          )}
                        </Menu.Item>
                        <Menu.Item>
                          {({ active }) => (
                            <button
                              onClick={() => setTheme('Dark')}
                              className={classNames(
                                active ? 'bg-gray-100' : '',
                                theme === 'Dark' ? 'bg-primary-50 text-primary-600' : 'text-gray-700',
                                'flex w-full items-center gap-2 px-3 py-2 text-sm'
                              )}
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                              </svg>
                              <span>Dark</span>
                            </button>
                          )}
                        </Menu.Item>
                      </Menu.Items>
                    </Transition>
                  </Menu>
                </div>
              </div>

              {/* Separator */}
              <div className="border-t border-gray-200 my-2"></div>

              {/* Menu Items */}
              <div className="py-1">
                <Menu.Item>
                  {({ active }) => (
                    <Link
                      to="/profile"
                      className={classNames(
                        active ? 'bg-gray-100' : '',
                        'flex items-center gap-3 px-4 py-2 text-sm text-gray-700'
                      )}
                    >
                      <UserIcon className="h-4 w-4" />
                      <span>Your profile</span>
                    </Link>
                  )}
                </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={() => logout()}
                    className={classNames(
                        active ? 'bg-gray-100' : '',
                        'flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-gray-700'
                    )}
                  >
                      <ArrowRightOnRectangleIcon className="h-4 w-4" />
                      <span>Log out</span>
                  </button>
                )}
              </Menu.Item>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>
      </header>

      {/* Navigation sidebar */}
      {!isNewProjectOpen && (
      <nav
        className={classNames(
          'fixed left-0 z-30 flex h-[calc(100%-3.5rem)] w-56 transform flex-col bg-white shadow-lg transition-transform duration-200 ease-in-out',
          isMobileView ? (isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0',
          'top-14' // Always below header
        )}
      >
        {/* Project Switcher */}
        <div className="border-b border-gray-200 px-3 py-3">
          <Menu as="div" className="relative">
            <div>
              <Menu.Button 
                className="flex w-full items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              >
                <FolderIcon className="h-4 w-4 text-gray-500" />
                <span className="flex-1 truncate text-left">{selectedProject.name}</span>
                <ChevronDownIcon className="h-4 w-4 text-gray-500" />
              </Menu.Button>
            </div>
            <Transition
              as={Fragment}
              enter="transition ease-out duration-200"
              enterFrom="transform opacity-0 scale-95"
              enterTo="transform opacity-100 scale-100"
              leave="transition ease-in duration-75"
              leaveFrom="transform opacity-100 scale-100"
              leaveTo="transform opacity-0 scale-95"
            >
              <Menu.Items className="absolute left-0 z-50 mt-2 w-64 origin-top-left rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                  Projects
                </div>
                {mockProjects.map((project) => (
                  <Menu.Item key={project.id}>
                    {({ active }) => (
                      <button
                        onClick={() => {
                          handleProjectChange(project)
                        }}
                        className={classNames(
                          active ? 'bg-gray-100' : '',
                          selectedProject.id === project.id ? 'bg-primary-50 text-primary-600' : 'text-gray-700',
                          'flex w-full items-center gap-2 px-3 py-2 text-sm'
                        )}
                      >
                        <FolderIcon className="h-4 w-4" />
                        <span className="flex-1 text-left">{project.name}</span>
                        {selectedProject.id === project.id && (
                          <span className="text-primary-600">✓</span>
                        )}
                      </button>
                    )}
                  </Menu.Item>
                ))}
                <div className="border-t border-gray-200 mt-1 pt-1">
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={() => {
                          setIsNewProjectOpen(true)
                        }}
                        className={classNames(
                          active ? 'bg-gray-100' : '',
                          'flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700'
                        )}
                      >
                        <PlusIcon className="h-4 w-4" />
                        <span>New Project</span>
                      </button>
                    )}
                  </Menu.Item>
                </div>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>
        
        <div className="mt-2 flex-1 px-2">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.to}
              onClick={() => isMobileView && setIsMobileMenuOpen(false)}
              className={({ isActive }) =>
                classNames(
                  isActive
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  'group flex items-center rounded-md px-3 py-2 text-sm font-medium'
                )
              }
            >
              <item.icon
                className="mr-2 h-4 w-4 flex-shrink-0"
                aria-hidden="true"
              />
              {item.name}
            </NavLink>
          ))}
        </div>

        {/* Upload Section */}
        <div className="border-t border-gray-200 px-2 py-3">
          <div className="space-y-3">
            {/* File Upload */}
            <div className="relative">
              <div
                className={classNames(
                  'border-2 border-dashed rounded-lg p-3 text-center transition-colors cursor-pointer',
                  isDragOver
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-300 hover:border-gray-400'
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <svg className="mx-auto h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-xs text-gray-600 mt-1">
                  <span className="font-medium text-primary-600">Upload Files</span>
                </p>
                <p className="text-xs text-gray-500">
                  Drag & drop or click
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileInput}
                className="hidden"
              />
            </div>

            {/* Uploaded Files Summary */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-2">
                <div className="bg-gray-50 rounded-lg p-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <svg className="h-4 w-4 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="text-xs text-gray-600">
                        {uploadedFiles.length} file(s) uploaded
                      </span>
                    </div>
                    <button
                      onClick={() => setUploadedFiles([])}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Help button */}
        <div className="border-t border-gray-200 px-2 py-2">
          <button
            onClick={() => setIsSupportModalOpen(true)}
            className="flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          >
            <QuestionMarkCircleIcon className="mr-2 h-4 w-4" aria-hidden="true" />
            Help & Support
          </button>
        </div>
      </nav>
      )}

      {/* Main content */}
      <div className={classNames(
        'pt-14 transition-[padding] duration-200 ease-in-out',
        isNewProjectOpen ? 'pl-0' : (isMobileView ? 'pl-0' : 'pl-56')
      )}>
        <main className="p-4">
          <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
            {isNewProjectOpen ? (
              <div className="mx-auto max-w-4xl">
                <div className="pt-12 pb-6">
                  <h1 className="text-4xl font-bold text-gray-900 mb-3">New Project</h1>
                  <p className="text-lg text-gray-600">Fill in the details below to create a new project</p>
                </div>

                <form onSubmit={handleProjectSubmit} className="space-y-8 pb-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Project Name */}
                    <div className="lg:col-span-2">
                      <label htmlFor="projectName" className="block text-sm font-semibold text-gray-900 mb-2">
                        Project Name
                      </label>
                      <input
                        type="text"
                        name="projectName"
                        id="projectName"
                        required
                        value={projectFormData.projectName}
                        onChange={handleProjectFormChange}
                        className="block w-full rounded-xl border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-2 focus:ring-primary-500 text-base px-5 py-3.5 border bg-white hover:border-gray-400"
                        placeholder="My Awesome Project"
                      />
                    </div>

                    {/* Project Description */}
                    <div className="lg:col-span-2">
                      <label htmlFor="projectDescription" className="block text-sm font-semibold text-gray-900 mb-2">
                        Project Description
                      </label>
                      <textarea
                        name="projectDescription"
                        id="projectDescription"
                        rows={4}
                        required
                        value={projectFormData.projectDescription}
                        onChange={handleProjectFormChange}
                        className="block w-full rounded-xl border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-2 focus:ring-primary-500 text-base px-5 py-3.5 border resize-none bg-white hover:border-gray-400"
                        placeholder="A brief description of what this project is about"
                      />
                    </div>

                    {/* Requirements */}
                    <div className="lg:col-span-2">
                      <label htmlFor="requirements" className="block text-sm font-semibold text-gray-900 mb-2">
                        Requirements
                      </label>
                      <textarea
                        name="requirements"
                        id="requirements"
                        rows={6}
                        required
                        value={projectFormData.requirements}
                        onChange={handleProjectFormChange}
                        className="block w-full rounded-xl border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-2 focus:ring-primary-500 text-base px-5 py-3.5 border resize-none bg-white hover:border-gray-400"
                        placeholder="List the key requirements and features for this project"
                      />
                    </div>

                    {/* Link to Half Baked Project */}
                    <div className="lg:col-span-1">
                      <label htmlFor="halfBakedProjectLink" className="block text-sm font-semibold text-gray-900 mb-2">
                        Link to (Half Baked) Project <span className="text-gray-400 font-normal text-xs">(optional)</span>
                      </label>
                      <input
                        type="url"
                        name="halfBakedProjectLink"
                        id="halfBakedProjectLink"
                        value={projectFormData.halfBakedProjectLink}
                        onChange={handleProjectFormChange}
                        className="block w-full rounded-xl border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-2 focus:ring-primary-500 text-base px-5 py-3.5 border bg-white hover:border-gray-400"
                        placeholder="https://example.com/project"
                      />
                    </div>

                    {/* Launch Deadline */}
                    <div className="lg:col-span-1">
                      <label htmlFor="launchDeadline" className="block text-sm font-semibold text-gray-900 mb-2">
                        Launch Deadline
                      </label>
                      <input
                        type="date"
                        name="launchDeadline"
                        id="launchDeadline"
                        required
                        value={projectFormData.launchDeadline}
                        onChange={handleProjectFormChange}
                        className="block w-full rounded-xl border-gray-300 shadow-sm transition-all focus:border-primary-500 focus:ring-2 focus:ring-primary-500 text-base px-5 py-3.5 border bg-white hover:border-gray-400"
                      />
                    </div>
                  </div>

                  {/* Form Actions */}
                  <div className="flex items-center justify-end gap-4 pt-8 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={handleProjectCancel}
                      className="rounded-xl px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-all border border-gray-300 hover:border-gray-400"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-primary-600 px-8 py-3 text-sm font-semibold text-white shadow-md hover:bg-primary-700 hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                    >
                      Create Project
                    </button>
                  </div>
                </form>
              </div>
            ) : (
            <Outlet />
            )}
          </div>
        </main>
      </div>

      {/* Mobile menu backdrop */}
      {isMobileMenuOpen && isMobileView && (
        <div
          className="fixed inset-0 z-20 bg-black bg-opacity-25 transition-opacity duration-200 ease-in-out"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Support ticket modal */}
      <SupportTicketModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
      />
    </div>
  )
} 