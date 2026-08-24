import { useState } from 'react'
import './App.css'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import ProductPage from './pages/ProductPage'
import DashboardPage from './pages/DashboardPage'
import PosPage from './pages/PosPage'
import HistoryPage from './pages/HistoryPage'

type Page = 'dashboard' | 'pos' | 'products' | 'history'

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
          <button type="button" onClick={() => setPage('products')} className={page === 'products' ? 'active' : ''}>
            Products
          </button>
          <button type="button" onClick={() => setPage('history')} className={page === 'history' ? 'active' : ''}>
            History
          </button>
        </nav>
        {page === 'dashboard' ? (
          <DashboardPage />
        ) : page === 'pos' ? (
          <PosPage />
        ) : page === 'products' ? (
          <ProductPage />
        ) : (
          <HistoryPage />
        )}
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
