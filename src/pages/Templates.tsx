import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  DocumentArrowUpIcon,
  DocumentTextIcon,
  TrashIcon,
  EyeIcon,
  PlayIcon,
} from '@heroicons/react/24/outline'

type Template = {
  id: string
  name: string
  uploadedAt: string
  variables: string[]
  size: string
}

// Mock data for demo
const mockTemplates: Template[] = [
  {
    id: '1',
    name: 'Legal_Brief_Template.docx',
    uploadedAt: '2024-02-20',
    variables: ['trial_date', 'client_name', 'case_number', 'judge_name'],
    size: '245 KB',
  },
  {
    id: '2',
    name: 'Contract_Agreement.docx',
    uploadedAt: '2024-02-19',
    variables: ['party_a', 'party_b', 'effective_date', 'contract_value'],
    size: '189 KB',
  },
]

export default function Templates() {
  const navigate = useNavigate()
  const [templates, setTemplates] = useState<Template[]>(mockTemplates)
  const [isDragOver, setIsDragOver] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    handleFiles(files)
  }

  const handleFiles = (files: File[]) => {
    // Filter for .docx files only
    const docxFiles = files.filter(f => f.name.endsWith('.docx'))

    docxFiles.forEach(file => {
      const newTemplate: Template = {
        id: Date.now().toString(),
        name: file.name,
        uploadedAt: new Date().toISOString().split('T')[0],
        variables: ['variable_1', 'variable_2'], // Would be parsed from document
        size: `${Math.round(file.size / 1024)} KB`,
      }
      setTemplates(prev => [newTemplate, ...prev])
    })
  }

  const handleDelete = (id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id))
    if (selectedTemplate?.id === id) {
      setSelectedTemplate(null)
    }
  }

  const handleGenerate = (template: Template) => {
    navigate('/documents', { state: { template } })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Templates</h1>
        <p className="mt-1 text-sm text-gray-500">
          Upload Word documents with variables like <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono">{'{{variable_name}}'}</code>
        </p>
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
          isDragOver
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-gray-400 bg-white'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-upload')?.click()}
      >
        <DocumentArrowUpIcon className="mx-auto h-12 w-12 text-gray-400" />
        <p className="mt-4 text-sm font-medium text-gray-900">
          Drop your Word document here, or click to browse
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Supports .docx files with {'{{variable}}'} placeholders
        </p>
        <input
          id="file-upload"
          type="file"
          accept=".docx"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(Array.from(e.target.files || []))}
        />
      </div>

      {/* Templates List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <h2 className="text-sm font-semibold text-gray-900">Your Templates</h2>
        </div>

        {templates.length === 0 ? (
          <div className="p-8 text-center">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-2 text-sm text-gray-500">No templates uploaded yet</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {templates.map((template) => (
              <li
                key={template.id}
                className={`p-4 hover:bg-gray-50 transition-colors ${
                  selectedTemplate?.id === template.id ? 'bg-primary-50' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className="flex items-center gap-3 flex-1 cursor-pointer"
                    onClick={() => setSelectedTemplate(template)}
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <DocumentTextIcon className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {template.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {template.variables.length} variables · {template.size} · Uploaded {template.uploadedAt}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleGenerate(template)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      <PlayIcon className="h-3.5 w-3.5" />
                      Generate
                    </button>
                    <button
                      onClick={() => setSelectedTemplate(template)}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                      title="Preview"
                    >
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(template.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Variables Preview */}
                {selectedTemplate?.id === template.id && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs font-medium text-gray-500 mb-2">Detected Variables:</p>
                    <div className="flex flex-wrap gap-2">
                      {template.variables.map((variable) => (
                        <span
                          key={variable}
                          className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono bg-gray-100 text-gray-700"
                        >
                          {`{{${variable}}}`}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
