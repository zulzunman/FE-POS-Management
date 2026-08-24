import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { dashboardApi } from '../api/dashboard'
import type { DashboardSummary } from '../types'
import { formatRupiah } from '../utils/format'

function DashboardPage() {
  const { token } = useAuth()
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    dashboardApi
      .summary(token ?? undefined)
      .then(setSummary)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard.'))
  }, [token])

  return (
    <section className="page">
      <div className="page-header">
        <h2>Dashboard</h2>
      </div>

      {error && <p className="form-error">{error}</p>}

      {!summary && !error ? (
        <p className="muted">Loading dashboard...</p>
      ) : summary ? (
        <div className="stat-grid">
          <div className="stat-card">
            <span className="stat-label">Today's Sales</span>
            <span className="stat-value">{formatRupiah(summary.total_sales_today)}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Transactions Today</span>
            <span className="stat-value">{summary.total_transactions_today}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Products</span>
            <span className="stat-value">{summary.total_products}</span>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export default DashboardPage
