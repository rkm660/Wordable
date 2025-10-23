import { Fragment, useState, useEffect, useRef } from 'react'
import { Outlet, NavLink, Link } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import { Menu, Transition } from '@headlessui/react'
import { toast, Toaster } from 'react-hot-toast'
import {
  HomeIcon,
  Cog6ToothIcon,
  UserCircleIcon,
  Bars3Icon,
  XMarkIcon,
  ClockIcon,
  UsersIcon,
  QuestionMarkCircleIcon,
  ChatBubbleLeftRightIcon,
  CubeIcon,
  BuildingStorefrontIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline'
import SupportTicketModal from '../components/SupportTicketModal'
import logo from '../assets/logo.svg'

const navigation = [
  { name: 'Dashboard', to: '/dashboard', icon: HomeIcon },
  { name: 'Inventory', to: '/inventory', icon: CubeIcon },
  { name: 'Partners', to: '/partners', icon: UsersIcon },
  { name: 'Customers', to: '/customers', icon: BuildingStorefrontIcon },
  { name: 'Orders', to: '/orders', icon: ClockIcon },
  { name: 'Reporting', to: '/reporting', icon: ChartBarIcon },
  { name: 'Assistant', to: '/assistant', icon: ChatBubbleLeftRightIcon },
  { name: 'Settings', to: '/settings', icon: Cog6ToothIcon },
]

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ')
}

export default function MainLayout() {
  const { user, logout } = useAuth0()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMobileView, setIsMobileView] = useState(false)
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false)
  
  // Upload state management
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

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
        <div className="flex items-center">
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
            <Link to="/dashboard" className="flex items-center">
              <span className="text-xl font-bold text-primary-600">Lively</span>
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