/**
 * Shared API response types
 */

import type { Project } from '../contexts/ProjectContext'

export interface ProjectsResponse {
  success: boolean
  count: number
  projects: Project[]
}

export interface ApiNotification {
  id: number
  message: string
  project_id: number
  marked_read: string | null
  created_at: string
  updated_at: string
  route: string | null
}

export interface ApiNotificationsResponse {
  success: boolean
  count: number
  notifications: ApiNotification[]
  detail?: string
}

export interface MarkReadResponse {
  success: boolean
  message: string
  notifications: ApiNotification[]
}

