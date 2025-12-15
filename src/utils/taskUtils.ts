/**
 * Task utility functions
 */

import type { CardCategory } from '../types/tasks'

/**
 * Map API status to list ID
 */
export function statusToListId(status: string): string {
  const normalized = status.toLowerCase().trim()
  if (normalized === 'to do' || normalized === 'todo') return 'todo'
  if (normalized === 'in progress' || normalized === 'in-progress') return 'in-progress'
  if (normalized === 'testing' || normalized === 'test') return 'testing'
  if (normalized === 'done' || normalized === 'completed' || normalized === 'complete') return 'done'
  return 'todo'
}

/**
 * Map API category to component category type
 */
export function mapCategory(apiCategory: string): CardCategory {
  const normalized = apiCategory.toLowerCase().trim()
  if (normalized.includes('bug') || normalized.includes('fix')) return 'fix'
  if (normalized.includes('design') || normalized.includes('ui') || normalized.includes('ux')) return 'design'
  if (normalized.includes('content') || normalized.includes('data') || normalized.includes('documentation')) return 'data'
  if (normalized.includes('enhancement') || normalized.includes('improvement') || normalized.includes('optimization')) return 'enhancement'
  return 'feature'
}

