import { useAuth0 } from '@auth0/auth0-react'
import { toast } from 'react-hot-toast'
import { useRef } from 'react'
import { XCircleIcon } from '@heroicons/react/24/outline'

interface UserCreatePayload {
  auth_zero_user_id: string
  auth_zero_email: string
  name?: string | null
  picture?: string | null
  email_verified?: boolean
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export const useUser = () => {
  const { user, getAccessTokenSilently } = useAuth0()
  const hasCreatedUser = useRef(false)

  const createUser = async () => {
    if (!user || hasCreatedUser.current) return

    hasCreatedUser.current = true

    const isAuth0DBUser = user.sub?.startsWith('auth0|')

    const payload: UserCreatePayload = {
      auth_zero_user_id: user.sub ?? '',
      auth_zero_email: user.email ?? '',
      name: !isAuth0DBUser && user.name ? user.name : null,
      picture: user.picture ?? null,
      email_verified: user.email_verified ?? false,
    }

    try {
      const accessToken = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
          scope: 'openid profile email',
        },
      })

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
        throw new Error(data.message || data.detail || 'Failed to create user')
      }

      return data
    } catch (error) {
      console.error('Error creating user:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to create user account. Please try again.'
      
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
      
      hasCreatedUser.current = false
      throw error
    }
  }

  return { createUser }
}

