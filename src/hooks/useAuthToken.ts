import { useCallback } from 'react'
import { useAuth0 } from '@auth0/auth0-react'

/**
 * Custom hook to get Auth0 access token with consistent configuration
 * This abstracts the repeated pattern of calling getAccessTokenSilently
 * with the same parameters across the codebase.
 */
export function useAuthToken() {
  const { getAccessTokenSilently } = useAuth0()

  const getAccessToken = useCallback(async (): Promise<string> => {
    return await getAccessTokenSilently({
      authorizationParams: {
        audience: import.meta.env.VITE_AUTH0_AUDIENCE,
        scope: 'openid profile email',
      },
    })
  }, [getAccessTokenSilently])

  return { getAccessToken }
}

