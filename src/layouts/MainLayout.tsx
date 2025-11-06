import { Fragment, useState, useEffect } from 'react'
import { Outlet, NavLink, Link, useParams, useNavigate } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import { Menu, Transition } from '@headlessui/react'
import { Toaster } from 'react-hot-toast'
import {
  Cog6ToothIcon,
  UserCircleIcon,
  Bars3Icon,
  XMarkIcon,
  QuestionMarkCircleIcon,
  FolderIcon,
  PuzzlePieceIcon,
  CreditCardIcon,
  ChevronDownIcon,
  PlusIcon,
} from '@heroicons/react/24/outline'
import SupportTicketModal from '../components/SupportTicketModal'

const navigation = [
  { name: 'Integrations', to: '/integrations', icon: PuzzlePieceIcon },
  { name: 'Account', to: '/account', icon: Cog6ToothIcon },
  { name: 'Billing', to: '/billing', icon: CreditCardIcon },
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
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMobileView, setIsMobileView] = useState(false)
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false)
  
  // Find selected project from URL or default to first project
  const selectedProject = mockProjects.find(p => p.id === projectId) || mockProjects[0]
  
  // Update URL when project changes
  const handleProjectChange = (project: typeof mockProjects[0]) => {
    const currentPath = window.location.pathname
    const newPath = currentPath.replace(`/${projectId || ''}`, `/${project.id}`)
    navigate(newPath || `/${project.id}/account`)
  }

  // Redirect to default project if no projectId in URL
  useEffect(() => {
    if (!projectId) {
      navigate(`/${mockProjects[0].id}/account`, { replace: true })
    }
  }, [projectId, navigate])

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
            <Link to={`/${selectedProject.id}/account`} className="flex items-center">
              <img src="/logo.svg" alt="Lively" className="h-12 w-auto" />
            </Link>
          )}
          
          {/* Project Switcher */}
          <Menu as="div" className="relative">
            <div>
              <Menu.Button 
                className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                onClick={() => setIsProjectMenuOpen(!isProjectMenuOpen)}
              >
                <FolderIcon className="h-4 w-4 text-gray-500" />
                <span className="max-w-[200px] truncate">{selectedProject.name}</span>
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
              <Menu.Items className="absolute left-0 z-10 mt-2 w-64 origin-top-left rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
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
                          // TODO: Implement create project functionality
                          setIsProjectMenuOpen(false)
                        }}
                        className={classNames(
                          active ? 'bg-gray-100' : '',
                          'flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700'
                        )}
                      >
                        <PlusIcon className="h-4 w-4" />
                        <span>Create New Project</span>
                      </button>
                    )}
                  </Menu.Item>
                </div>
              </Menu.Items>
            </Transition>
          </Menu>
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
            <Menu.Items className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={() => logout()}
                    className={classNames(
                      active ? '' : '',
                      'block w-full bg-white px-4 py-2 text-left text-xs text-gray-700'
                    )}
                  >
                    Sign out
                  </button>
                )}
              </Menu.Item>
            </Menu.Items>
          </Transition>
        </Menu>
      </header>

      {/* Navigation sidebar */}
      <nav
        className={classNames(
          'fixed left-0 z-30 flex h-[calc(100%-3.5rem)] w-56 transform flex-col bg-white shadow-lg transition-transform duration-200 ease-in-out',
          isMobileView ? (isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0',
          'top-14' // Always below header
        )}
      >
        <div className="mt-2 flex-1 px-2">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={`/${selectedProject.id}${item.to}`}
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

      {/* Main content */}
      <div className={classNames(
        'pt-14 transition-[padding] duration-200 ease-in-out',
        isMobileView ? 'pl-0' : 'pl-56'
      )}>
        <main className="p-4">
          <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
            <Outlet />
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