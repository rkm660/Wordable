import { useEffect, useRef } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { Navigate } from 'react-router-dom'

/**
 * Component that redirects to Auth0 login immediately if not authenticated
 * Prevents any content from rendering before redirect
 */
export default function AuthRedirect() {
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0()
  const hasRedirected = useRef(false)

  // Redirect immediately on mount if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated && !hasRedirected.current) {
      hasRedirected.current = true
      loginWithRedirect({
        authorizationParams: {
          prompt: 'select_account'
        }
      })
    }
  }, [isLoading, isAuthenticated, loginWithRedirect])

  // Show nothing while loading or redirecting
  if (isLoading || !isAuthenticated) {
    return null
  }

  // If authenticated, redirect to overview
  return <Navigate to="/overview" replace />
}

