import { useEffect } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { useUser } from '../hooks/useUser'

export default function AuthCallback() {
  const { isAuthenticated, isLoading } = useAuth0()
  const { createUser } = useUser()

  useEffect(() => {
    const handleUserCreation = async () => {
      if (isAuthenticated && !isLoading) {
        await createUser()
      }
    }

    handleUserCreation()
  }, [isAuthenticated, isLoading, createUser])

  return null
} 