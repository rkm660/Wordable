import { useProject } from '../contexts/ProjectContext'
import { normalizeStatus } from '../utils/projectStatus'
import Chat from '../pages/Chat'
import NotFound from '../pages/NotFound'

/**
 * Wrapper component for Chat route that shows 404 if project is queued
 */
export default function ChatRoute() {
  const { selectedProject } = useProject()
  const isQueued = normalizeStatus(selectedProject?.status) === 'queue'

  if (isQueued) {
    return <NotFound />
  }

  return <Chat />
}

