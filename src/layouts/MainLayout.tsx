import { Fragment, useState, useEffect, useRef } from 'react'
import { Outlet, NavLink, Link } from 'react-router-dom'
import { Menu, Transition } from '@headlessui/react'
import { toast, Toaster } from 'react-hot-toast'
import {
  Bars3Icon,
  XMarkIcon,
  CheckCircleIcon,
  UserCircleIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  DocumentDuplicateIcon,
  DocumentTextIcon,
  CreditCardIcon,
  QuestionMarkCircleIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline'
import SupportTicketModal from '../components/SupportTicketModal'

const navigation = [
  { name: 'Templates', to: '/templates', icon: DocumentDuplicateIcon },
  { name: 'Documents', to: '/documents', icon: DocumentTextIcon },
  { name: 'Billing', to: '/billing', icon: CreditCardIcon },
  { name: 'Settings', to: '/settings', icon: Cog6ToothIcon },
]

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ')
}

export default function MainLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMobileView, setIsMobileView] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)
  const [uploadingFiles, setUploadingFiles] = useState<Set<string>>(new Set())
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const isMobile = window.innerWidth < 768
      setIsMobileView(isMobile)
      if (!isMobile) {
        setIsMobileMenuOpen(false)
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Upload handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const uploadFile = async (file: File) => {
    const fileId = `${Date.now()}-${file.name}`
    setUploadingFiles(prev => new Set(prev).add(fileId))

    try {
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      // TODO: Implement actual file upload logic here
      console.log('File uploaded:', file.name)

      return { success: true, fileName: file.name }
    } finally {
      setUploadingFiles(prev => {
        const next = new Set(prev)
        next.delete(fileId)
        return next
      })
    }
  }

  const handleFileUploads = async (files: File[]) => {
    if (files.length === 0) return

    const totalFiles = files.length
    let successCount = 0

    const toastId = toast.loading(`0/${totalFiles} files uploaded`, {
      duration: Infinity,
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

    for (const file of files) {
      try {
        await uploadFile(file)
        successCount++
        toast.loading(`${successCount}/${totalFiles} files uploaded`, {
          id: toastId,
          duration: Infinity,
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
      } catch {
        toast.error(`Failed to upload ${file.name}`, {
          duration: 4000,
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
      }
    }

    if (successCount > 0) {
      toast.success(`${successCount}/${totalFiles} files uploaded`, {
        id: toastId,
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
        icon: <CheckCircleIcon className="h-5 w-5 text-green-600" />,
      })
    } else {
      toast.dismiss(toastId)
    }
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    await handleFileUploads(Array.from(e.dataTransfer.files))
  }

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    await handleFileUploads(files)
  }

  return (
    <div className="min-h-screen">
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
              className="bg-white text-gray-500 hover:text-gray-600 p-2 -m-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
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
            <Link to="/templates" className="flex items-center gap-2 md:gap-3 group">
              <span className="text-xl font-bold text-gray-900">Wordable</span>
            </Link>
          )}
        </div>

        {/* Profile Menu */}
        <div className="flex items-center">
          <Menu as="div" className="relative">
            <div>
              <Menu.Button className="flex items-center rounded-full bg-white text-sm p-2 -m-2 min-h-[44px] min-w-[44px] justify-center">
                <span className="sr-only">Open user menu</span>
                <UserCircleIcon className="h-7 w-7 text-gray-400" />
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
              <Menu.Items className="absolute right-0 z-10 mt-2 w-64 max-w-[calc(100vw-2rem)] origin-top-right rounded-md bg-white py-3 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none" style={{ backgroundColor: 'white' }}>
                {/* User Info Section */}
                <div className="px-4 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-500 text-sm font-medium text-white">
                      U
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        User
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        user@example.com
                      </p>
                    </div>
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
                        onClick={() => console.log('Logout clicked')}
                        className={classNames(
                          active ? 'bg-gray-100' : 'bg-white',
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
        </div>
      </header>

      {/* Navigation sidebar */}
      <nav
        className={classNames(
          'fixed left-0 z-30 flex h-[calc(100%-3.5rem)] w-56 md:w-56 transform flex-col bg-white shadow-lg transition-transform duration-200 ease-in-out',
          isMobileView ? (isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full') : 'translate-x-0',
          'top-14'
        )}
      >
        {/* Navigation Items */}
        <div className="mt-4 flex-1 px-2">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.to}
              onClick={() => {
                isMobileView && setIsMobileMenuOpen(false)
              }}
              className={({ isActive }) =>
                classNames(
                  isActive
                    ? 'bg-primary-50 text-primary-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                  'group flex items-center rounded-md px-3 py-2.5 text-sm font-medium min-h-[44px]'
                )
              }
            >
              <item.icon
                className="mr-2 h-4 w-4 flex-shrink-0"
                aria-hidden="true"
              />
              <span className="flex-1">{item.name}</span>
            </NavLink>
          ))}
        </div>

        {/* Upload Status */}
        {uploadingFiles.size > 0 && (
          <div className="px-2 space-y-2">
            <div className="bg-primary-50 rounded-lg p-2 border border-primary-200">
              <div className="flex items-center justify-center">
                <svg className="h-4 w-4 text-primary-600 mr-2 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="text-xs text-primary-700 font-medium">
                  Uploading file(s)...
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Upload Section */}
        <div className="border-t border-gray-200 px-2 py-3">
          <div className="space-y-3">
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
          </div>
        </div>

        {/* Credits Section */}
        <div className="border-t border-gray-200 px-3 py-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-gray-700">Credits</span>
            <span className="text-xs text-gray-500">87 / 100</span>
          </div>
          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-primary-500 rounded-full" style={{ width: '87%' }} />
          </div>
          <Link
            to="/billing"
            className="mt-2 block text-xs text-primary-600 hover:text-primary-700 font-medium"
          >
            Upgrade Plan
          </Link>
        </div>

        {/* Help button */}
        <div className="border-t border-gray-200 px-2 py-2">
          <button
            onClick={() => setIsSupportModalOpen(true)}
            className="flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            style={{ backgroundColor: 'transparent' }}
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
        <main className="p-4 md:p-6">
          <div className="mx-auto max-w-7xl">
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
