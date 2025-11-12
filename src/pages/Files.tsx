import { useState } from 'react'
import { TrashIcon, DocumentIcon, PhotoIcon, DocumentTextIcon, ArrowDownTrayIcon, FolderIcon, Squares2X2Icon, ListBulletIcon } from '@heroicons/react/24/outline'
import { useFiles } from '../contexts/FilesContext'

interface FileItem {
  id: string
  name: string
  size: number
  type: string
  uploadedAt: Date
}

// Mock files - will be replaced with actual file data from MainLayout or API
const mockFiles: FileItem[] = [
  {
    id: '1',
    name: 'project-requirements.pdf',
    size: 2456789,
    type: 'application/pdf',
    uploadedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: '2',
    name: 'design-mockups.fig',
    size: 12345678,
    type: 'application/fig',
    uploadedAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
  },
  {
    id: '3',
    name: 'screenshot.png',
    size: 892345,
    type: 'image/png',
    uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  },
  {
    id: '4',
    name: 'api-documentation.md',
    size: 45678,
    type: 'text/markdown',
    uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: '5',
    name: 'logo.svg',
    size: 12345,
    type: 'image/svg+xml',
    uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  },
]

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
  const { files: contextFiles, removeFile } = useFiles()
  const [localFiles, setLocalFiles] = useState<FileItem[]>(mockFiles)
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  
  // Combine context files (from sidebar uploads) with local mock files
  const allFiles: FileItem[] = [
    ...contextFiles.map(f => ({
      id: f.id,
      name: f.file.name,
      size: f.file.size,
      type: f.file.type || 'application/octet-stream',
      uploadedAt: f.uploadedAt,
    })),
    ...localFiles
  ]

  const handleRemoveFile = (fileId: string) => {
    // Check if file is in context
    const contextFile = contextFiles.find(f => f.id === fileId)
    if (contextFile) {
      removeFile(fileId)
    } else {
      // If not in context, remove from local
      setLocalFiles(localFiles.filter(file => file.id !== fileId))
    }
  }

  const handleDownloadFile = (file: FileItem) => {
    // In a real implementation, this would fetch the file from the server
    // For now, we'll create a blob and trigger a download
    const blob = new Blob(['Mock file content'], { type: file.type })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = file.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8 pb-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Files</h1>
        <p className="mt-1 text-sm text-gray-500">
          View and manage your project files
        </p>
      </div>

      {allFiles.length === 0 ? (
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
                {allFiles.length} {allFiles.length === 1 ? 'File' : 'Files'}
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
              {allFiles.map((file) => {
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
                            <span className="text-xs text-gray-500 font-medium">{formatFileSize(file.size)}</span>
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
                {allFiles.map((file) => {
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
                          <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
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
