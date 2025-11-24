import { ProjectLifecycleStage } from './projectLifecycle'

/**
 * Project Status Types
 * 
 * Pre-Launch (Lifecycle Stages):
 * - queue: Project added to queue
 * - assigned: Assigned to engineer
 * - scoped: Engineer has scoped the project
 * - quoted: Quote sent to client
 * - approved: Client approved quote
 * 
 * Post-Launch (Project Health):
 * - on-track: Project is on track
 * - at-risk: Project is at risk
 * - behind: Project is behind schedule
 * 
 * Final:
 * - completed: Project is completed
 */

// Pre-launch lifecycle stages (from projectLifecycle.ts)
export type PreLaunchStatus = ProjectLifecycleStage

// Post-launch project health statuses
export type PostLaunchStatus = 'on-track' | 'at-risk' | 'behind'

// Final status
export type FinalStatus = 'completed'

// All possible project statuses
export type ProjectStatus = PreLaunchStatus | PostLaunchStatus | FinalStatus

// Status constants
export const PRE_LAUNCH_STATUSES: readonly PreLaunchStatus[] = [
  'queue',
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

/**
 * Normalize a status string to lowercase
 */
export function normalizeStatus(status: string | null | undefined): string | null {
  if (!status) return null
  return status.toLowerCase()
}

/**
 * Check if a status is a pre-launch lifecycle stage
 */
export function isPreLaunchStatus(status: string | null | undefined): boolean {
  const normalized = normalizeStatus(status)
  if (!normalized) return false
  return PRE_LAUNCH_STATUSES.includes(normalized as PreLaunchStatus)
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
  if (PRE_LAUNCH_STATUSES.includes(normalized as PreLaunchStatus)) {
    return normalized as ProjectLifecycleStage
  }
  
  return null
}

/**
 * Get the color class for a status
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
  
  // Pre-launch stages have labels in projectLifecycle.ts
  if (isPreLaunchStatus(normalized)) {
    // These will be handled by getStageInfo from projectLifecycle.ts
    return normalized.charAt(0).toUpperCase() + normalized.slice(1)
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

