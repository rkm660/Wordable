/**
 * Shared task-related types and interfaces
 */

export type CardCategory = 'feature' | 'enhancement' | 'fix' | 'design' | 'data'

export interface Card {
  id: string
  title: string
  description?: string
  category: CardCategory
}

export interface List {
  id: string
  name: string
  cards: Card[]
}

export interface ApiTask {
  id: number
  created_at: string
  updated_at: string
  trello_board_id: string
  name: string
  description: string | null
  category: string
  status: string
  project_id: number
}

export interface ApiTasksResponse {
  success: boolean
  count: number
  tasks: ApiTask[]
  detail?: string
}

