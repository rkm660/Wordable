import { createContext, useContext, ReactNode } from 'react'

export interface Project {
  id: number
  owner_id: string
  name: string
  description: string
  requirements: string
  existing_link: string | null
  preview_link: string | null
  specified_launch_date: string | null
  estimated_launch_date: string | null
  status: string | null
  lifecycle_stage?: string | null // 'queued' | 'assigned' | 'scoped' | 'quoted' | 'approved' | 'in-progress'
  created_at: string
  monitoring_summary?: {
    title: string
    description: string
  }
  assigned_engineer?: {
    name: string | null
    picture: string | null
    rating: number
    review_count: number
    linkedin_profile: string | null
    github_profile: string | null
  } | null
}

interface ProjectContextType {
  selectedProject: Project | null
  refreshProjects?: (activeProjectId?: number | null) => Promise<void>
  refreshUser?: () => Promise<any>
  updateActiveProject?: (projectId: number | null) => Promise<any>
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined)

export function ProjectProvider({ children, selectedProject, refreshProjects, refreshUser, updateActiveProject }: { children: ReactNode; selectedProject: Project | null; refreshProjects?: (activeProjectId?: number | null) => Promise<void>; refreshUser?: () => Promise<any>; updateActiveProject?: (projectId: number | null) => Promise<any> }) {
  return (
    <ProjectContext.Provider value={{ selectedProject, refreshProjects, refreshUser, updateActiveProject }}>
      {children}
    </ProjectContext.Provider>
  )
}

export function useProject() {
  const context = useContext(ProjectContext)
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider')
  }
  return context
}

