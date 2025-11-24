import { useState } from 'react'
import { XMarkIcon, InformationCircleIcon } from '@heroicons/react/24/outline'
import { ProjectLifecycleStage, getStageInfo } from '../utils/projectLifecycle'

interface ProjectLifecycleBannerProps {
  currentStage: ProjectLifecycleStage | null | undefined
  onDismiss?: () => void
  onLearnMore?: () => void
}

export default function ProjectLifecycleBanner({ 
  currentStage, 
  onDismiss,
  onLearnMore 
}: ProjectLifecycleBannerProps) {
  const [isDismissed, setIsDismissed] = useState(false)
  const stageInfo = getStageInfo(currentStage)

  if (isDismissed || !stageInfo || currentStage === 'in-progress') {
    return null
  }

  const handleDismiss = () => {
    setIsDismissed(true)
    onDismiss?.()
  }

  return (
    <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
      <div className="flex items-start space-x-3">
        <InformationCircleIcon className="h-5 w-5 text-primary-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-primary-900">
              Current Stage: {stageInfo.label}
            </h3>
            {onDismiss && (
              <button
                onClick={handleDismiss}
                className="text-primary-400 hover:text-primary-600 transition-colors"
                aria-label="Dismiss"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="text-sm text-primary-700 mt-1">
            {stageInfo.description}
          </p>
          {onLearnMore && (
            <button
              onClick={onLearnMore}
              className="text-sm font-medium text-primary-600 hover:text-primary-700 mt-2"
            >
              Learn more about the process →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

