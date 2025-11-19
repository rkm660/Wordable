import { useState, useEffect, useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { TrashIcon, DocumentIcon, PhotoIcon, DocumentTextIcon, ArrowDownTrayIcon, FolderIcon, Squares2X2Icon, ListBulletIcon } from '@heroicons/react/24/outline'
import { useProject } from '../contexts/ProjectContext'
import toast from 'react-hot-toast'
import { CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/outline'

interface ApiFile {
  id: number
  created_at: string
  updated_at: string
  project_id: number
  name: string
  path: string
  download_url?: string // Optional signed URL from files list
}

interface ApiFilesResponse {
  success: boolean
  count: number
  files: ApiFile[]
}

interface FileItem {
  id: string
  name: string
  size: number
  type: string
  uploadedAt: Date
  path?: string
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function formatDate(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60))
    if (hours === 0) {
      const minutes = Math.floor(diff / (1000 * 60))
      return minutes <= 1 ? 'Just now' : `${minutes}m ago`
    }
    return `${hours}h ago`
  }
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function getFileIcon(type: string) {
  if (type.startsWith('image/')) {
    return PhotoIcon
  }
  if (type.includes('pdf') || type.includes('document')) {
    return DocumentTextIcon
  }
  return DocumentIcon
}

function getFileIconColor(type: string): string {
  if (type.startsWith('image/')) {
    return 'text-pink-500 bg-pink-50'
  }
  if (type.includes('pdf')) {
    return 'text-red-500 bg-red-50'
  }
  if (type.includes('document') || type.includes('text')) {
    return 'text-blue-500 bg-blue-50'
  }
  if (type.includes('fig') || type.includes('design')) {
    return 'text-purple-500 bg-purple-50'
  }
  return 'text-gray-500 bg-gray-50'
}

type ViewMode = 'list' | 'grid'

export default function Files() {
  const { user, getAccessTokenSilently } = useAuth0()
  const { selectedProject } = useProject()
  const [files, setFiles] = useState<FileItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [viewMode, setViewMode] = useState<ViewMode>('list')

  const fetchFiles = useCallback(async () => {
    if (!selectedProject?.id || !user?.sub) {
      setFiles([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/projects/${selectedProject.id}/files`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      const data: ApiFilesResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || `Failed to fetch files: ${response.statusText}`)
      }

      // Map API files to FileItem format
      const mappedFiles: FileItem[] = (data.files || []).map((file) => {
        // Infer file type from extension
        const extension = file.name.split('.').pop()?.toLowerCase() || ''
        let mimeType = 'application/octet-stream'
        if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extension)) {
          mimeType = `image/${extension === 'jpg' ? 'jpeg' : extension}`
        } else if (extension === 'pdf') {
          mimeType = 'application/pdf'
        } else if (['txt', 'md'].includes(extension)) {
          mimeType = 'text/plain'
        } else if (extension === 'doc' || extension === 'docx') {
          mimeType = 'application/msword'
        }

        return {
          id: file.id.toString(),
          name: file.name,
          size: 0, // API doesn't provide size, we'll show N/A
          type: mimeType,
          uploadedAt: new Date(file.created_at),
          path: file.path,
        }
      })

      setFiles(mappedFiles)
    } catch (err) {
      console.error('Error fetching files:', err)
      toast.error('Failed to load files', {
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
      setFiles([])
    } finally {
      setIsLoading(false)
    }
  }, [selectedProject?.id, user?.sub, getAccessTokenSilently])

  useEffect(() => {
    fetchFiles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProject?.id, user?.sub])

  const handleRemoveFile = async (fileId: string) => {
    if (!user?.sub) return

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      const response = await fetch(`${API_BASE_URL}/api/files/${fileId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || data.message || `Failed to delete file: ${response.statusText}`)
      }

      toast.success('File deleted successfully', {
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

      // Refresh files list
      await fetchFiles()
    } catch (err) {
      console.error('Error deleting file:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete file'
      toast.error(errorMessage, {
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
    }
  }

  const handleDownloadFile = async (file: FileItem) => {
    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

      // Always get a fresh signed URL from the download endpoint
      const response = await fetch(`${API_BASE_URL}/api/files/${file.id}/download`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || errorData.message || 'Failed to get download URL')
      }

      const data = await response.json()
      
      if (!data.success) {
        throw new Error('Invalid download URL response')
      }

      // Extract signedURL from download_url object
      let downloadUrl: string
      if (typeof data.download_url === 'string') {
        downloadUrl = data.download_url
      } else if (data.download_url?.signedURL && typeof data.download_url.signedURL === 'string') {
        downloadUrl = data.download_url.signedURL
      } else {
        throw new Error('Download URL is invalid - expected string or object with signedURL property')
      }

      // Fetch the file and trigger download to user's downloads folder
      const fileResponse = await fetch(downloadUrl)
      if (!fileResponse.ok) {
        throw new Error('Failed to download file from storage')
      }

      const blob = await fileResponse.blob()
      const url = URL.createObjectURL(blob)
      
      // Create a temporary anchor element to trigger download
      const link = document.createElement('a')
      link.href = url
      link.download = file.name
      document.body.appendChild(link)
      link.click()
      
      // Cleanup
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Error downloading file:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to download file'
      toast.error(errorMessage, {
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
        icon: <XMarkIcon className="h-5 w-5 text-red-600" />,
      })
    }
  }

  // Listen for file upload events from sidebar
  useEffect(() => {
    const handleFilesUploaded = () => {
      fetchFiles()
    }

    window.addEventListener('files-uploaded', handleFilesUploaded)
    return () => {
      window.removeEventListener('files-uploaded', handleFilesUploaded)
    }
  }, [fetchFiles])

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Files</h1>
        <p className="mt-1 text-sm text-gray-500">
          View and manage your project files
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <p className="text-gray-500">Loading files...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-gradient-to-br from-gray-50 to-white rounded-xl border-2 border-dashed border-gray-200">
          <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <FolderIcon className="h-8 w-8 text-gray-400" />
          </div>
          <p className="text-base font-semibold text-gray-900 mb-1">No files yet</p>
          <p className="text-sm text-gray-500">Upload files using the sidebar</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                {files.length} {files.length === 1 ? 'File' : 'Files'}
              </h2>
              <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  title="List view"
                >
                  <ListBulletIcon className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  title="Grid view"
                >
                  <Squares2X2Icon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {viewMode === 'list' ? (
            <div className="divide-y divide-gray-100">
              {files.map((file) => {
                const FileIcon = getFileIcon(file.type)
                const iconColor = getFileIconColor(file.type)
                return (
                  <div
                    key={file.id}
                    className="px-8 py-5 hover:bg-gray-50 transition-colors group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 flex-1 min-w-0">
                        <div className={`flex-shrink-0 h-12 w-12 rounded-lg ${iconColor} flex items-center justify-center`}>
                          <FileIcon className="h-6 w-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate mb-1">{file.name}</p>
                          <div className="flex items-center space-x-3">
                            <span className="text-xs text-gray-500 font-medium">
                              {file.size > 0 ? formatFileSize(file.size) : 'N/A'}
                            </span>
                            <span className="text-xs text-gray-300">•</span>
                            <span className="text-xs text-gray-500">{formatDate(file.uploadedAt)}</span>
                          </div>
                        </div>
                      </div>
                      <div className="ml-6 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleDownloadFile(file)}
                          className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          title="Download file"
                        >
                          <ArrowDownTrayIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleRemoveFile(file.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove file"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="p-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {files.map((file) => {
                  const FileIcon = getFileIcon(file.type)
                  const iconColor = getFileIconColor(file.type)
                  const isImage = file.type.startsWith('image/')
                  
                  return (
                    <div
                      key={file.id}
                      className="group relative bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-all cursor-pointer"
                    >
                      <div className="flex flex-col items-center space-y-3">
                        {isImage ? (
                          <div className="w-full aspect-square bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                            <div className={`w-full h-full ${iconColor} flex items-center justify-center`}>
                              <FileIcon className="h-12 w-12" />
                            </div>
                          </div>
                        ) : (
                          <div className={`w-full aspect-square ${iconColor} rounded-lg flex items-center justify-center`}>
                            <FileIcon className="h-12 w-12" />
                          </div>
                        )}
                        <div className="w-full text-center">
                          <p className="text-xs font-semibold text-gray-900 truncate mb-1" title={file.name}>
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {file.size > 0 ? formatFileSize(file.size) : 'N/A'}
                          </p>
                        </div>
                      </div>
                      <div className="absolute top-2 right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDownloadFile(file)
                          }}
                          className="p-1.5 bg-white text-gray-600 hover:text-primary-600 rounded shadow-sm transition-colors"
                          title="Download file"
                        >
                          <ArrowDownTrayIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRemoveFile(file.id)
                          }}
                          className="p-1.5 bg-white text-gray-600 hover:text-red-600 rounded shadow-sm transition-colors"
                          title="Remove file"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
