import { useAuth0 } from '@auth0/auth0-react'
import { Navigate } from 'react-router-dom'

export default function Home() {
  const { isAuthenticated, loginWithRedirect } = useAuth0()

  if (isAuthenticated) {
    return <Navigate to="/overview" replace />
  }

  return (
    <div className="fixed inset-0 isolate overflow-hidden" style={{ backgroundColor: 'rgba(240, 249, 255, 0.6)' }}>
      <div className="flex items-center justify-center min-h-screen">
        <img 
          src="/logo.svg" 
          alt="Lively" 
          onClick={() => loginWithRedirect()}
          className="h-16 w-auto sm:h-20 md:h-24 cursor-pointer hover:opacity-80 transition-opacity" 
        />
      </div>
    </div>
  )
} 