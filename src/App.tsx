import { useState } from 'react'
import './App.css'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

type Page = 'dashboard' | 'pos'

function DashboardPlaceholder() {
  return (
    <section className="page">
      <h2>Dashboard</h2>
      <p>Ringkasan penjualan akan tampil di sini (Fase 4).</p>
    </section>
  )
}

function PosPlaceholder() {
  return (
    <section className="page">
      <h2>POS</h2>
      <p>Halaman kasir akan tampil di sini (Fase 5).</p>
    </section>
  )
}

function AppContent() {
  const { user } = useAuth()
  const [page, setPage] = useState<Page>('dashboard')

  if (!user) {
    return <LoginPage />
  }

  return (
    <ProtectedRoute>
      <Layout>
        <nav className="page-nav">
          <button type="button" onClick={() => setPage('dashboard')} className={page === 'dashboard' ? 'active' : ''}>
            Dashboard
          </button>
          <button type="button" onClick={() => setPage('pos')} className={page === 'pos' ? 'active' : ''}>
            POS
          </button>
        </nav>
        {page === 'dashboard' ? <DashboardPlaceholder /> : <PosPlaceholder />}
      </Layout>
    </ProtectedRoute>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
