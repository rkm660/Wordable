import { useState, useEffect } from 'react'
import { XMarkIcon, InformationCircleIcon } from '@heroicons/react/24/outline'

interface OnboardingTooltipProps {
  isVisible: boolean
  onDismiss: () => void
  title: string
  description: string
  position?: 'top' | 'bottom' | 'left' | 'right'
}

export default function OnboardingTooltip({
  isVisible,
  onDismiss,
  title,
  description,
  position = 'bottom',
}: OnboardingTooltipProps) {
  const [isDismissed, setIsDismissed] = useState(false)

  useEffect(() => {
    if (!isVisible) {
      setIsDismissed(false)
    }
  }, [isVisible])

  if (!isVisible || isDismissed) {
    return null
  }

  const handleDismiss = () => {
    setIsDismissed(true)
    onDismiss()
  }

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  }

  return (
    <div className={`absolute z-50 ${positionClasses[position]}`}>
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-4 max-w-xs">
        <div className="flex items-start space-x-3">
          <InformationCircleIcon className="h-5 w-5 text-primary-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
              <button
                onClick={handleDismiss}
                className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
                aria-label="Dismiss"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-gray-600 mt-1">{description}</p>
          </div>
        </div>
        {/* Arrow */}
        <div className={`absolute ${
          position === 'top' ? 'top-full left-1/2 -translate-x-1/2 border-t-white border-t-8 border-x-transparent border-x-8' :
          position === 'bottom' ? 'bottom-full left-1/2 -translate-x-1/2 border-b-white border-b-8 border-x-transparent border-x-8' :
          position === 'left' ? 'left-full top-1/2 -translate-y-1/2 border-l-white border-l-8 border-y-transparent border-y-8' :
          'right-full top-1/2 -translate-y-1/2 border-r-white border-r-8 border-y-transparent border-y-8'
        }`} />
      </div>
    </div>
  )
}

