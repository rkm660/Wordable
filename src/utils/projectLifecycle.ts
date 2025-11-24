export type ProjectLifecycleStage = 
  | 'queue'           // Project added to queue
  | 'assigned'        // Assigned to engineer
  | 'scoped'          // Engineer has scoped the project
  | 'quoted'          // Quote sent to client
  | 'approved'        // Client approved quote

export interface LifecycleStageInfo {
  stage: ProjectLifecycleStage
  label: string
  description: string
  icon: string
}

export const LIFECYCLE_STAGES: LifecycleStageInfo[] = [
  {
    stage: 'queue',
    label: 'Queued',
    description: 'Your project has been added to our queue and is waiting to be assigned to an engineer.',
    icon: 'queue',
  },
  {
    stage: 'assigned',
    label: 'Assigned',
    description: 'An engineer has been assigned to your project and will begin sizing your project.',
    icon: 'assigned',
  },
  {
    stage: 'scoped',
    label: 'Scoped',
    description: 'The engineer has completed scoping your project and is preparing a quote.',
    icon: 'scoped',
  },
  {
    stage: 'quoted',
    label: 'Quoted',
    description: 'A detailed quote has been prepared and sent to you for review.',
    icon: 'quoted',
  },
  {
    stage: 'approved',
    label: 'Approved',
    description: 'We\'ve received your payment. Development will begin shortly.',
    icon: 'approved',
  },
]

export function getStageInfo(stage: ProjectLifecycleStage | null | undefined): LifecycleStageInfo | null {
  if (!stage) return null
  return LIFECYCLE_STAGES.find(s => s.stage === stage) || null
}

export function getStageIndex(stage: ProjectLifecycleStage | null | undefined): number {
  if (!stage) return -1
  return LIFECYCLE_STAGES.findIndex(s => s.stage === stage)
}

export function isStageComplete(currentStage: ProjectLifecycleStage | null | undefined, checkStage: ProjectLifecycleStage): boolean {
  const currentIndex = getStageIndex(currentStage)
  const checkIndex = getStageIndex(checkStage)
  return currentIndex >= checkIndex && currentIndex >= 0
}

