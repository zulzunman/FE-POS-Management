import type { ReactNode } from 'react'
import { useAuth } from '../context/AuthContext'

function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()

  return (
    <div className="layout">
      <header className="layout-header">
        <span className="layout-brand">Simple POS</span>
        {user && (
          <div className="layout-user">
            <span>
              {user.name} <em>({user.role})</em>
            </span>
            <button type="button" onClick={() => void logout()} className="btn-logout">
              Logout
            </button>
          </div>
        )}
      </header>
      <main className="layout-main">{children}</main>
    </div>
  )
}

export default Layout
