import { useAuth0 } from '@auth0/auth0-react'
import { toast } from 'react-hot-toast'
import { useRef, useState, useCallback } from 'react'
import { XCircleIcon } from '@heroicons/react/24/outline'

interface UserCreatePayload {
  auth_zero_user_id: string
  auth_zero_email: string
  name?: string | null
  picture?: string | null
}

interface UserData {
  id: number
  auth_zero_user_id: string
  auth_zero_email: string
  name: string | null
  picture: string | null
  active_project_id: number | null
  created_at: string
  updated_at: string
}

interface UserResponse {
  success: boolean
  user: UserData
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export const useUser = () => {
  const { user, getAccessTokenSilently } = useAuth0()
  const hasCreatedUser = useRef(false)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [userLoading, setUserLoading] = useState(false)

  const createUser = async () => {
    if (!user || hasCreatedUser.current) return

    hasCreatedUser.current = true

    const isAuth0DBUser = user.sub?.startsWith('auth0|')

    const payload: UserCreatePayload = {
      auth_zero_user_id: user.sub ?? '',
      auth_zero_email: user.email ?? '',
      name: !isAuth0DBUser && user.name ? user.name : null,
      picture: user.picture ?? null,
    }

    try {
      let accessToken: string
      try {
        accessToken = await getAccessTokenSilently({
          authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE,
            scope: 'openid profile email',
          },
        })
      } catch (tokenError) {
        // Don't show toast for network errors
        hasCreatedUser.current = false
        throw tokenError
      }

      const response = await fetch(`${API_BASE_URL}/api/users`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        const errorDetail = data.message || data.detail || ''
        const isNetworkError =
          errorDetail.includes('Token verification failed') ||
          errorDetail.includes('HTTPSConnectionPool') ||
          errorDetail.includes('Max retries exceeded') ||
          errorDetail.includes('NameResolutionError') ||
          errorDetail.includes('Failed to resolve')

        if (isNetworkError) {
          hasCreatedUser.current = false
          throw new Error('Network error')
        }

        throw new Error(errorDetail || 'Failed to create user')
      }

      return data
    } catch (error) {
      console.error('Error creating user:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to create user account. Please try again.'
      
      // Only show toast for non-network errors
      const isNetworkError =
        errorMessage.includes('Token verification failed') ||
        errorMessage.includes('HTTPSConnectionPool') ||
        errorMessage.includes('Max retries exceeded') ||
        errorMessage.includes('NameResolutionError') ||
        errorMessage.includes('Failed to resolve') ||
        errorMessage.includes('Failed to fetch') ||
        errorMessage.includes('NetworkError') ||
        errorMessage === 'Network error'

      if (!isNetworkError) {
        toast.error(errorMessage, {
          duration: 5000,
          position: 'top-right',
          style: {
            background: '#ffffff',
            color: '#111827',
            padding: '12px 16px',
            borderRadius: '6px',
            fontSize: '12px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          },
          icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
        })
      }
      
      hasCreatedUser.current = false
      throw error
    }
  }

  const fetchUser = useCallback(async () => {
    if (!user) return null

    setUserLoading(true)

    try {
      let accessToken: string
      try {
        accessToken = await getAccessTokenSilently({
          authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE,
            scope: 'openid profile email',
          },
        })
      } catch (tokenError) {
        // Don't show toast for network errors
        setUserLoading(false)
        return null
      }

      const response = await fetch(`${API_BASE_URL}/api/users/me`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      })

      const data: UserResponse = await response.json()

      if (!response.ok) {
        const errorDetail = (data as any).message || (data as any).detail || ''
        const isNetworkError =
          errorDetail.includes('Token verification failed') ||
          errorDetail.includes('HTTPSConnectionPool') ||
          errorDetail.includes('Max retries exceeded') ||
          errorDetail.includes('NameResolutionError') ||
          errorDetail.includes('Failed to resolve')

        if (isNetworkError) {
          setUserLoading(false)
          return null
        }

        throw new Error(data.user ? 'Failed to fetch user' : errorDetail || 'Failed to fetch user')
      }

      if (data.success && data.user) {
        setUserData(data.user)
        return data.user
      }

      return null
    } catch (error) {
      console.error('Error fetching user:', error)
      const errorMessage = error instanceof Error ? error.message : ''
      
      // Don't show toast for 404 (user not found) or network errors
      const isNetworkError =
        errorMessage.includes('Token verification failed') ||
        errorMessage.includes('HTTPSConnectionPool') ||
        errorMessage.includes('Max retries exceeded') ||
        errorMessage.includes('NameResolutionError') ||
        errorMessage.includes('Failed to resolve') ||
        errorMessage.includes('Failed to fetch') ||
        errorMessage.includes('NetworkError')

      if (!errorMessage.includes('404') && !isNetworkError) {
        toast.error('Failed to load user data. Please try again.', {
          duration: 5000,
          position: 'top-right',
          style: {
            background: '#ffffff',
            color: '#111827',
            padding: '12px 16px',
            borderRadius: '6px',
            fontSize: '12px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          },
          icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
        })
      }
      return null
    } finally {
      setUserLoading(false)
    }
  }, [user, getAccessTokenSilently])

  const updateActiveProject = useCallback(async (projectId: number | null) => {
    if (!user) return

    try {
      let accessToken: string
      try {
        accessToken = await getAccessTokenSilently({
          authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE,
            scope: 'openid profile email',
          },
        })
      } catch (tokenError) {
        // Don't show toast for network errors
        throw tokenError
      }

      const response = await fetch(`${API_BASE_URL}/api/users/me`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ active_project_id: projectId }),
      })

      const data: UserResponse = await response.json()

      if (!response.ok) {
        const errorDetail = (data as any).message || (data as any).detail || ''
        const isNetworkError =
          errorDetail.includes('Token verification failed') ||
          errorDetail.includes('HTTPSConnectionPool') ||
          errorDetail.includes('Max retries exceeded') ||
          errorDetail.includes('NameResolutionError') ||
          errorDetail.includes('Failed to resolve')

        if (isNetworkError) {
          throw new Error('Network error')
        }

        throw new Error(data.user ? 'Failed to update user' : errorDetail || 'Failed to update active project')
      }

      if (data.success && data.user) {
        setUserData(data.user)
        return data.user
      }

      return null
    } catch (error) {
      console.error('Error updating active project:', error)
      const errorMessage = error instanceof Error ? error.message : ''
      
      // Only show toast for non-network errors
      const isNetworkError =
        errorMessage.includes('Token verification failed') ||
        errorMessage.includes('HTTPSConnectionPool') ||
        errorMessage.includes('Max retries exceeded') ||
        errorMessage.includes('NameResolutionError') ||
        errorMessage.includes('Failed to resolve') ||
        errorMessage.includes('Failed to fetch') ||
        errorMessage.includes('NetworkError') ||
        errorMessage === 'Network error'

      if (!isNetworkError) {
        toast.error('Failed to update active project. Please try again.', {
          duration: 5000,
          position: 'top-right',
          style: {
            background: '#ffffff',
            color: '#111827',
            padding: '12px 16px',
            borderRadius: '6px',
            fontSize: '12px',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          },
          icon: <XCircleIcon className="h-5 w-5 text-red-600" />,
        })
      }
      throw error
    }
  }, [user, getAccessTokenSilently])

  return { createUser, fetchUser, updateActiveProject, userData, userLoading }
}

