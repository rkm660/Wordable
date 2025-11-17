import { createContext, useContext, ReactNode } from 'react'

interface Project {
  id: number
  owner_id: string
  name: string
  description: string
  requirements: string
  existing_link: string | null
  launch_date: string | null
  created_at: string
}

interface ProjectContextType {
  selectedProject: Project | null
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined)

export function ProjectProvider({ children, selectedProject }: { children: ReactNode; selectedProject: Project | null }) {
  return (
    <ProjectContext.Provider value={{ selectedProject }}>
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

