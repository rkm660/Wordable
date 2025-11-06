import { useAuth0 } from '@auth0/auth0-react'
import { Navigate } from 'react-router-dom'

export default function Home() {
  const { isAuthenticated, loginWithRedirect } = useAuth0()

  if (isAuthenticated) {
    // Redirect to default project (first project)
    return <Navigate to="/1/account" replace />
  }

  return (
    <div className="fixed inset-0 isolate overflow-hidden bg-gray-100">
      <div className="flex items-center justify-center min-h-screen">
        <img 
          src="/logo.svg" 
          alt="Lively" 
          onClick={() => loginWithRedirect()}
          className="h-40 w-auto sm:h-56 md:h-72 cursor-pointer hover:opacity-80 transition-opacity" 
        />
      </div>
    </div>
  )
} 