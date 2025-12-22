import { useState, useEffect } from 'react'
import { useAuth0 } from '@auth0/auth0-react'
import { Navigate } from 'react-router-dom'

export default function Home() {
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0()
  const [isHovered, setIsHovered] = useState(false)
  const [isClicked, setIsClicked] = useState(false)
  const [showParticles, setShowParticles] = useState(false)
  const [particles, setParticles] = useState<Array<{
    id: number
    angle: number
    angleRad: number
    distance: number
    delay: number
    size: number
    color: string
    endX: number
    endY: number
  }>>([])

  // Automatically redirect to Auth0 login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      loginWithRedirect({
        authorizationParams: {
          prompt: 'select_account'
        }
      })
    }
  }, [isLoading, isAuthenticated, loginWithRedirect])

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center" style={{ backgroundColor: 'rgba(240, 249, 255, 0.6)' }}>
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/overview" replace />
  }

  const handleClick = () => {
    setIsClicked(true)
    
    // Generate particles for explode effect with varied colors
    const particleColors = ['bg-primary-400', 'bg-primary-500', 'bg-primary-600', 'bg-cyan-400', 'bg-cyan-500', 'bg-blue-400', 'bg-blue-500']
    const newParticles = Array.from({ length: 50 }, (_, i) => {
      const angle = (360 / 50) * i
      const angleRad = (angle * Math.PI) / 180
      const distance = 200 + Math.random() * 300 // Random distance between 200-500px
      return {
        id: i,
        angle,
        angleRad,
        distance,
        delay: Math.random() * 0.15,
        size: 3 + Math.random() * 4, // Random size between 3-7px
        color: particleColors[Math.floor(Math.random() * particleColors.length)],
        endX: Math.cos(angleRad) * distance,
        endY: -Math.sin(angleRad) * distance, // Negative because Y increases downward
      }
    })
    setParticles(newParticles)
    
    // Show particles after a brief delay to sync with rotation
    setTimeout(() => {
      setShowParticles(true)
    }, 200)
    
    // Navigate after all animations complete
    setTimeout(() => {
      loginWithRedirect({
        authorizationParams: {
          prompt: 'select_account'
        }
      })
    }, 1300) // Total animation time: 500ms rotation + 800ms explode
  }

  return (
    <div className="fixed inset-0 isolate overflow-hidden" style={{ backgroundColor: 'rgba(240, 249, 255, 0.6)' }}>
      <div className="flex items-center justify-center min-h-screen relative">
        {/* Logo with animations */}
        <div className="relative" style={{ width: 'fit-content', height: 'fit-content' }}>
          <img 
          src="/logo.svg" 
            alt="Lively" 
            onClick={handleClick}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`h-16 w-auto sm:h-20 md:h-24 cursor-pointer ${
              isHovered && !isClicked ? 'scale-150' : isClicked ? 'scale-200 rotate-[720deg] opacity-0' : 'scale-100'
            }`}
            style={{
              transformOrigin: 'center',
              transition: isClicked 
                ? 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease-out' 
                : 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          />
          
          {/* Explode particles */}
          {showParticles && (
            <div className="absolute inset-0 pointer-events-none overflow-visible" style={{ width: '400%', height: '400%', left: '-150%', top: '-150%' }}>
              {particles.map((particle) => (
                <div
                  key={particle.id}
                  className={`absolute rounded-full ${particle.color} shadow-lg`}
                  style={{
                    left: '50%',
                    top: '50%',
                    width: `${particle.size}px`,
                    height: `${particle.size}px`,
                    transform: `translate(-50%, -50%)`,
                    animation: `explode 0.8s ease-out ${particle.delay}s forwards`,
                    '--end-x': `${particle.endX}px`,
                    '--end-y': `${particle.endY}px`,
                  } as React.CSSProperties & { '--end-x': string; '--end-y': string }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add explode animation */}
      <style>{`
        @keyframes explode {
          0% {
            opacity: 1;
            transform: translate(-50%, -50%) translateX(0) translateY(0) scale(1);
          }
          50% {
            opacity: 0.8;
            transform: translate(-50%, -50%) translateX(calc(0.5 * var(--end-x, 0px))) translateY(calc(0.5 * var(--end-y, 0px))) scale(1.3);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) translateX(var(--end-x, 0px)) translateY(var(--end-y, 0px)) scale(0);
          }
        }
      `}</style>
    </div>
  )
} 