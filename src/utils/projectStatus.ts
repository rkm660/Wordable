/**
 * Project Status System
 * 
 * This module provides a unified system for managing project statuses across the application.
 * 
 * Status Categories:
 * - Pre-Launch (Lifecycle Stages): queued → assigned → scoped → quoted → approved
 * - Post-Launch (Project Health): on-track, at-risk, behind
 * - Final: completed
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/**
 * Pre-launch lifecycle stages that projects go through before development begins
 */
export type ProjectLifecycleStage = 
  | 'queued'          // Project added to queue
  | 'assigned'        // Assigned to engineer
  | 'scoped'          // Engineer has scoped the project
  | 'quoted'          // Quote sent to client
  | 'approved'        // Client approved quote

/**
 * Post-launch project health statuses (during active development)
 */
export type PostLaunchStatus = 'on-track' | 'at-risk' | 'behind'

/**
 * Final project status
 */
export type FinalStatus = 'completed'

/**
 * All possible project statuses
 */
export type ProjectStatus = ProjectLifecycleStage | PostLaunchStatus | FinalStatus

// ============================================================================
// LIFECYCLE STAGE METADATA
// ============================================================================

export interface LifecycleStageInfo {
  stage: ProjectLifecycleStage
  label: string
  description: string
  icon: string
}

export const LIFECYCLE_STAGES: readonly LifecycleStageInfo[] = [
  {
    stage: 'queued',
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
] as const

// ============================================================================
// STATUS CONSTANTS
// ============================================================================

export const PRE_LAUNCH_STATUSES: readonly ProjectLifecycleStage[] = [
  'queued',
  'assigned',
  'scoped',
  'quoted',
  'approved',
] as const

export const POST_LAUNCH_STATUSES: readonly PostLaunchStatus[] = [
  'on-track',
  'at-risk',
  'behind',
] as const

export const FINAL_STATUSES: readonly FinalStatus[] = [
  'completed',
] as const

export const ALL_STATUSES: readonly ProjectStatus[] = [
  ...PRE_LAUNCH_STATUSES,
  ...POST_LAUNCH_STATUSES,
  ...FINAL_STATUSES,
] as const

// ============================================================================
// UTILITY FUNCTIONS - LIFECYCLE STAGES
// ============================================================================

/**
 * Get metadata for a lifecycle stage
 */
export function getStageInfo(stage: ProjectLifecycleStage | null | undefined): LifecycleStageInfo | null {
  if (!stage) return null
  return LIFECYCLE_STAGES.find(s => s.stage === stage) || null
}

/**
 * Get the index of a lifecycle stage in the progression order
 */
export function getStageIndex(stage: ProjectLifecycleStage | null | undefined): number {
  if (!stage) return -1
  return LIFECYCLE_STAGES.findIndex(s => s.stage === stage)
}

/**
 * Check if a lifecycle stage has been completed (reached or passed)
 */
export function isStageComplete(
  currentStage: ProjectLifecycleStage | null | undefined,
  checkStage: ProjectLifecycleStage
): boolean {
  const currentIndex = getStageIndex(currentStage)
  const checkIndex = getStageIndex(checkStage)
  return currentIndex >= checkIndex && currentIndex >= 0
}

// ============================================================================
// UTILITY FUNCTIONS - STATUS CLASSIFICATION
// ============================================================================

/**
 * Normalize a status string to lowercase for consistent comparison
 */
export function normalizeStatus(status: string | null | undefined): string | null {
  if (!status) return null
  return status.toLowerCase().trim()
}

/**
 * Check if a status is a pre-launch lifecycle stage
 */
export function isPreLaunchStatus(status: string | null | undefined): boolean {
  const normalized = normalizeStatus(status)
  if (!normalized) return false
  return PRE_LAUNCH_STATUSES.includes(normalized as ProjectLifecycleStage)
}

/**
 * Check if a status is a post-launch health status
 */
export function isPostLaunchStatus(status: string | null | undefined): boolean {
  const normalized = normalizeStatus(status)
  if (!normalized) return false
  return POST_LAUNCH_STATUSES.includes(normalized as PostLaunchStatus)
}

/**
 * Check if a status is completed
 */
export function isCompletedStatus(status: string | null | undefined): boolean {
  const normalized = normalizeStatus(status)
  return normalized === 'completed'
}

/**
 * Map a status string to a ProjectLifecycleStage if it's a pre-launch status
 */
export function mapStatusToLifecycleStage(
  status: string | null | undefined
): ProjectLifecycleStage | null {
  if (!status) return null
  
  const normalized = normalizeStatus(status)
  if (!normalized) return null
  
  // Check if it's a valid pre-launch lifecycle stage
  if (PRE_LAUNCH_STATUSES.includes(normalized as ProjectLifecycleStage)) {
    return normalized as ProjectLifecycleStage
  }
  
  return null
}

// ============================================================================
// UTILITY FUNCTIONS - STATUS DISPLAY
// ============================================================================

/**
 * Get the Tailwind CSS color class for a status
 */
export function getStatusColor(status: string | null | undefined): string {
  const normalized = normalizeStatus(status)
  if (!normalized) return 'bg-gray-500'
  
  // Pre-launch stages - use primary color
  if (isPreLaunchStatus(normalized)) {
    return 'bg-primary-500'
  }
  
  // Post-launch and final statuses
  switch (normalized) {
    case 'on-track':
    case 'completed':
      return 'bg-green-500'
    case 'at-risk':
      return 'bg-yellow-500'
    case 'behind':
    case 'blocked':
      return 'bg-red-500'
    case 'not-started':
      return 'bg-gray-500'
    default:
      return 'bg-gray-500'
  }
}

/**
 * Get a human-readable label for a status
 */
export function getStatusLabel(status: string | null | undefined): string {
  const normalized = normalizeStatus(status)
  if (!normalized) return 'Unknown'
  
  // Pre-launch stages - use metadata from LIFECYCLE_STAGES
  if (isPreLaunchStatus(normalized)) {
    const stageInfo = getStageInfo(normalized as ProjectLifecycleStage)
    return stageInfo?.label || normalized.charAt(0).toUpperCase() + normalized.slice(1)
  }
  
  // Post-launch and final statuses
  switch (normalized) {
    case 'on-track':
      return 'On Track'
    case 'at-risk':
      return 'At Risk'
    case 'behind':
      return 'Behind'
    case 'completed':
      return 'Completed'
    default:
      return normalized
  }
}
