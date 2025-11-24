import { CheckCircleIcon, ClockIcon } from '@heroicons/react/24/outline'
import { CheckCircleIcon as CheckCircleIconSolid } from '@heroicons/react/24/solid'
import { ProjectLifecycleStage, LIFECYCLE_STAGES, getStageIndex, isStageComplete } from '../utils/projectLifecycle'

interface ProjectLifecycleTimelineProps {
  currentStage: ProjectLifecycleStage | null | undefined
  onLearnMore?: () => void
}

export default function ProjectLifecycleTimeline({ currentStage, onLearnMore }: ProjectLifecycleTimelineProps) {
  const currentIndex = getStageIndex(currentStage)

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Project Journey</h2>
          {onLearnMore && (
            <button
              onClick={onLearnMore}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Learn more
            </button>
          )}
        </div>
      </div>
      <div className="p-6">
        <div className="relative">
          {LIFECYCLE_STAGES.map((stage, index) => {
            const isCompleted = isStageComplete(currentStage, stage.stage)
            const isCurrent = getStageIndex(currentStage) === index

            return (
              <div key={stage.stage} className="relative flex items-start space-x-4 pb-8 last:pb-0">
                {/* Connector line */}
                {index < LIFECYCLE_STAGES.length - 1 && (
                  <div className="absolute left-4 top-8 h-full w-0.5">
                    <div className={`h-full w-full ${
                      isCompleted ? 'bg-green-200' : 'bg-gray-200'
                    }`} />
                  </div>
                )}

                {/* Icon */}
                <div className="relative flex-shrink-0 mt-0.5 z-10">
                  {isCompleted ? (
                    <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircleIconSolid className="h-5 w-5 text-green-600" />
                    </div>
                  ) : isCurrent ? (
                    <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                      <ClockIcon className="h-5 w-5 text-primary-600" />
                    </div>
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                      <div className="h-3 w-3 rounded-full bg-gray-300" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-center space-x-2">
                    <h3 className={`text-sm font-medium ${
                      isCurrent ? 'text-primary-600' : isCompleted ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {stage.label}
                    </h3>
                    {isCurrent && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-100 text-primary-800">
                        Current
                      </span>
                    )}
                  </div>
                  <p className={`text-sm mt-1 ${
                    isCurrent || isCompleted ? 'text-gray-600' : 'text-gray-400'
                  }`}>
                    {stage.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

