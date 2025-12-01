import { Navigate, Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { useUser } from '../hooks/useUser'
import LoadingSpinner from './LoadingSpinner'

export default function EngineerProtectedRoute() {
  const { isAuthenticated, isLoading: authLoading } = useAuth0()
  const { userData, userLoading, fetchUser } = useUser()

  useEffect(() => {
    if (isAuthenticated && !userData && !userLoading) {
      fetchUser()
    }
  }, [isAuthenticated, userData, userLoading, fetchUser])

  if (authLoading || userLoading) {
    return <LoadingSpinner />
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  if (userData?.role !== 'engineer') {
    return <Navigate to="/overview" replace />
  }

  return <Outlet />
}

