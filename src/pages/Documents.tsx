import { useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import {
  DocumentTextIcon,
  ArrowDownTrayIcon,
  SparklesIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline'

type Template = {
  id: string
  name: string
  uploadedAt: string
  variables: string[]
  size: string
}

type GeneratedDocument = {
  id: string
  templateName: string
  generatedAt: string
  status: 'completed' | 'processing' | 'failed'
  downloadUrl?: string
}

type VariablePrompt = {
  variable: string
  prompt: string
  generatedValue?: string
}

// Mock generated documents
const mockGeneratedDocs: GeneratedDocument[] = [
  {
    id: '1',
    templateName: 'Legal_Brief_Template.docx',
    generatedAt: '2024-02-20 14:32',
    status: 'completed',
    downloadUrl: '#',
  },
  {
    id: '2',
    templateName: 'Contract_Agreement.docx',
    generatedAt: '2024-02-19 09:15',
    status: 'completed',
    downloadUrl: '#',
  },
]

export default function Documents() {
  const location = useLocation()
  const templateFromNav = location.state?.template as Template | undefined

  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(templateFromNav || null)
  const [variablePrompts, setVariablePrompts] = useState<VariablePrompt[]>(
    templateFromNav?.variables.map(v => ({ variable: v, prompt: '' })) || []
  )
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedDocs, setGeneratedDocs] = useState<GeneratedDocument[]>(mockGeneratedDocs)

  const handlePromptChange = (variable: string, prompt: string) => {
    setVariablePrompts(prev =>
      prev.map(vp => (vp.variable === variable ? { ...vp, prompt } : vp))
    )
  }

  const handleGenerate = async () => {
    if (!selectedTemplate) return

    setIsGenerating(true)

    // Simulate AI generation
    await new Promise(resolve => setTimeout(resolve, 2000))

    const newDoc: GeneratedDocument = {
      id: Date.now().toString(),
      templateName: selectedTemplate.name,
      generatedAt: new Date().toLocaleString(),
      status: 'completed',
      downloadUrl: '#',
    }

    setGeneratedDocs(prev => [newDoc, ...prev])
    setIsGenerating(false)
    setSelectedTemplate(null)
    setVariablePrompts([])
  }

  const getPromptPlaceholder = (variable: string): string => {
    const placeholders: Record<string, string> = {
      trial_date: 'e.g., "Look up the next available trial date for California Superior Court"',
      client_name: 'e.g., "Use the client name from case #12345"',
      case_number: 'e.g., "Generate a new case number in format CA-2024-XXXXX"',
      judge_name: 'e.g., "Find the assigned judge for Department 5"',
      effective_date: 'e.g., "Use today\'s date formatted as Month DD, YYYY"',
      contract_value: 'e.g., "Calculate 15% of $500,000 and format as currency"',
    }
    return placeholders[variable] || `Enter an AI prompt to generate value for {{${variable}}}`
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
        <p className="mt-1 text-sm text-gray-500">
          Generate documents with AI-populated variables
        </p>
      </div>

      {/* Generation Panel */}
      {selectedTemplate ? (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setSelectedTemplate(null)
                  setVariablePrompts([])
                }}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <ArrowLeftIcon className="h-4 w-4" />
              </button>
              <div>
                <h2 className="text-sm font-semibold text-gray-900">{selectedTemplate.name}</h2>
                <p className="text-xs text-gray-500">{selectedTemplate.variables.length} variables to fill</p>
              </div>
            </div>
            <button
              onClick={handleGenerate}
              disabled={isGenerating || variablePrompts.every(vp => !vp.prompt)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isGenerating ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <SparklesIcon className="h-4 w-4" />
                  Generate Document
                </>
              )}
            </button>
          </div>

          <div className="p-4 space-y-4">
            <p className="text-xs text-gray-500">
              Enter AI prompts for each variable. The AI will generate values based on your instructions.
            </p>

            {variablePrompts.map(({ variable, prompt }) => (
              <div key={variable} className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <code className="bg-gray-100 px-2 py-0.5 rounded text-xs font-mono text-primary-600">
                    {`{{${variable}}}`}
                  </code>
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => handlePromptChange(variable, e.target.value)}
                  placeholder={getPromptPlaceholder(variable)}
                  rows={2}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
          <SparklesIcon className="mx-auto h-12 w-12 text-gray-300" />
          <p className="mt-2 text-sm font-medium text-gray-900">Ready to generate?</p>
          <p className="mt-1 text-xs text-gray-500">
            Select a template from the{' '}
            <Link to="/templates" className="text-primary-600 hover:text-primary-700">
              Templates
            </Link>{' '}
            page and click "Generate"
          </p>
        </div>
      )}

      {/* Generated Documents */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <h2 className="text-sm font-semibold text-gray-900">Generated Documents</h2>
        </div>

        {generatedDocs.length === 0 ? (
          <div className="p-8 text-center">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-2 text-sm text-gray-500">No documents generated yet</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {generatedDocs.map((doc) => (
              <li key={doc.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${
                      doc.status === 'completed' ? 'bg-green-100' :
                      doc.status === 'processing' ? 'bg-yellow-100' : 'bg-red-100'
                    }`}>
                      {doc.status === 'completed' ? (
                        <CheckCircleIcon className="h-5 w-5 text-green-600" />
                      ) : doc.status === 'processing' ? (
                        <ClockIcon className="h-5 w-5 text-yellow-600" />
                      ) : (
                        <DocumentTextIcon className="h-5 w-5 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {doc.templateName.replace('.docx', '_generated.docx')}
                      </p>
                      <p className="text-xs text-gray-500">
                        Generated {doc.generatedAt}
                      </p>
                    </div>
                  </div>
                  {doc.status === 'completed' && (
                    <button
                      onClick={() => console.log('Download:', doc.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
                    >
                      <ArrowDownTrayIcon className="h-3.5 w-3.5" />
                      Download
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Credits Usage */}
      <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl border border-primary-100 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900">Document Credits</p>
            <p className="text-xs text-gray-500">87 credits remaining this month</p>
          </div>
          <Link
            to="/billing"
            className="text-xs font-medium text-primary-600 hover:text-primary-700"
          >
            Upgrade Plan →
          </Link>
        </div>
        <div className="mt-2 h-2 bg-white rounded-full overflow-hidden">
          <div className="h-full bg-primary-500 rounded-full" style={{ width: '87%' }} />
        </div>
      </div>
    </div>
  )
}
