import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { transactionApi } from '../api/transactions'
import type { TransactionListRow, TransactionDetail, TransactionListMeta } from '../types'
import { formatRupiah } from '../utils/format'

function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso)
    return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
  } catch {
    return iso
  }
}

function HistoryPage() {
  const { token } = useAuth()

  const [rows, setRows] = useState<TransactionListRow[]>([])
  const [meta, setMeta] = useState<TransactionListMeta | null>(null)
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [detail, setDetail] = useState<TransactionDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)

  async function load(p: number) {
    setLoading(true)
    setError(null)
    try {
      const res = await transactionApi.list(
        {
          search: search || undefined,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
          page: p,
        },
        token ?? undefined,
      )
      setRows(res.data)
      setMeta(res.meta)
      setPage(res.meta.page)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load transactions.')
      setRows([])
      setMeta(null)
    } finally {
      setLoading(false)
    }
  }

  // Reload saat search / filter tanggal berubah (debounce search)
  useEffect(() => {
    const t = setTimeout(() => void load(1), 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, dateFrom, dateTo, token])

  async function openDetail(id: number) {
    setDetailLoading(true)
    setDetailError(null)
    try {
      const data = await transactionApi.detail(id, token ?? undefined)
      setDetail(data)
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Failed to load transaction detail.')
    } finally {
      setDetailLoading(false)
    }
  }

  function applyFilterResetPage() {
    void load(1)
  }

  return (
    <section className="page">
      <div className="page-header">
        <h2>Transaction History</h2>
      </div>

      <div className="history-filters">
        <input
          type="search"
          className="search-input hist-search"
          placeholder="Search by transaction number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label className="hist-date">
          From
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </label>
        <label className="hist-date">
          To
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </label>
        <button type="button" className="btn-secondary" onClick={applyFilterResetPage}>
          Apply
        </button>
      </div>

      {error && (
        <p className="form-error" onClick={() => setError(null)}>
          {error}
        </p>
      )}

      {loading ? (
        <p className="muted">Loading transactions...</p>
      ) : rows.length === 0 ? (
        <p className="muted">No transactions found.</p>
      ) : (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>Transaction #</th>
                <th>Date</th>
                <th>Cashier</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id}>
                  <td>{t.transaction_number}</td>
                  <td>{formatDateTime(t.transaction_date)}</td>
                  <td>{t.cashier}</td>
                  <td>{formatRupiah(t.total)}</td>
                  <td>
                    <span className={`badge badge-${t.status}`}>{t.status}</span>
                  </td>
                  <td>
                    <button type="button" className="btn-secondary" onClick={() => void openDetail(t.id)}>
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {meta && meta.total_pages > 1 && (
            <div className="history-pagination">
              <button
                type="button"
                className="btn-secondary"
                disabled={page <= 1}
                onClick={() => void load(page - 1)}
              >
                Prev
              </button>
              <span className="muted">
                Page {page} of {meta.total_pages}
              </span>
              <button
                type="button"
                className="btn-secondary"
                disabled={page >= meta.total_pages}
                onClick={() => void load(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {detail && (
        <div className="modal-overlay" onClick={() => setDetail(null)}>
          <div className="modal receipt-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Transaction Detail</h3>
            {detailError && <p className="form-error">{detailError}</p>}
            {detailLoading ? (
              <p className="muted">Loading detail...</p>
            ) : (
              <>
                <p className="receipt-number">{detail.transaction_number}</p>
                <div className="receipt-row">
                  <span>Date</span>
                  <span>{formatDateTime(detail.transaction_date)}</span>
                </div>
                <div className="receipt-row">
                  <span>Cashier</span>
                  <span>{detail.cashier}</span>
                </div>
                <div className="receipt-row">
                  <span>Status</span>
                  <span>{detail.status}</span>
                </div>

                <table className="data-table detail-items">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Qty</th>
                      <th>Price</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.items.map((it) => (
                      <tr key={it.product_id}>
                        <td>
                          {it.name}
                          <span className="detail-code"> ({it.code})</span>
                        </td>
                        <td>{it.quantity}</td>
                        <td>{formatRupiah(it.price)}</td>
                        <td>{formatRupiah(it.subtotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="receipt-row">
                  <span>Total</span>
                  <span>{formatRupiah(detail.total)}</span>
                </div>
                <div className="receipt-row">
                  <span>Payment</span>
                  <span>{formatRupiah(detail.payment)}</span>
                </div>
                <div className="receipt-row">
                  <span>Change</span>
                  <span>{formatRupiah(detail.change)}</span>
                </div>

                <button type="button" className="btn-primary" onClick={() => setDetail(null)}>
                  Close
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default HistoryPage