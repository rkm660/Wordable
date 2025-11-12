import { useState } from 'react'
import { TrashIcon, DocumentIcon, PhotoIcon, DocumentTextIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline'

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

export default function Files() {
  const [files, setFiles] = useState<FileItem[]>(mockFiles)

  const handleRemoveFile = (fileId: string) => {
    setFiles(files.filter(file => file.id !== fileId))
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Files</h1>
        <p className="mt-1 text-sm text-gray-500">
          View and manage your project files
        </p>
      </div>

      {files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <DocumentIcon className="h-12 w-12 text-gray-400 mb-4" />
          <p className="text-sm font-medium text-gray-900 mb-1">No files yet</p>
          <p className="text-xs text-gray-500">Upload files using the sidebar</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="divide-y divide-gray-200">
            {files.map((file) => {
              const FileIcon = getFileIcon(file.type)
              return (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <div className="flex-shrink-0">
                      <FileIcon className="h-8 w-8 text-gray-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                      <div className="flex items-center space-x-3 mt-1">
                        <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                        <span className="text-xs text-gray-400">•</span>
                        <p className="text-xs text-gray-500">{formatDate(file.uploadedAt)}</p>
                      </div>
                    </div>
                  </div>
                  <div className="ml-4 flex items-center space-x-2">
                    <button
                      onClick={() => handleDownloadFile(file)}
                      className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors flex-shrink-0"
                      title="Download file"
                    >
                      <ArrowDownTrayIcon className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleRemoveFile(file.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                      title="Remove file"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
