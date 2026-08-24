import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth()

  useEffect(() => {
    if (!user) {
      window.location.href = '/'
    }
  }, [user])

  if (!user) {
    return null
  }

  return <>{children}</>
}

export default ProtectedRoute
