import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { productApi } from '../api/products'
import { transactionApi } from '../api/transactions'
import type { CheckoutResponse } from '../api/transactions'
import { useCart } from '../hooks/useCart'
import type { Product } from '../types'
import { formatRupiah } from '../utils/format'

function PosPage() {
  const { token } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const { items, addItem, updateQuantity, removeItem, clear, subtotal, totalItems } = useCart()

  const [payment, setPayment] = useState('')
  const [processing, setProcessing] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<CheckoutResponse | null>(null)

  const paymentNumber = Number(payment) || 0
  const change = paymentNumber - subtotal
  const canCheckout = items.length > 0 && paymentNumber >= subtotal && !processing

  useEffect(() => {
    const t = setTimeout(() => {
      productApi
        .list(search || undefined, 'active', token ?? undefined)
        .then(setProducts)
        .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load products.'))
        .finally(() => setLoading(false))
    }, 300)
    return () => clearTimeout(t)
  }, [search, token])

  async function handleCheckout() {
    setCheckoutError(null)
    setProcessing(true)
    try {
      const result = await transactionApi.checkout(
        {
          items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
          payment: paymentNumber,
          idempotency_key: crypto.randomUUID(),
        },
        token ?? undefined
      )
      setReceipt(result)
      clear()
      setPayment('')
      await reloadProducts()
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : 'Checkout failed. Please try again.')
    } finally {
      setProcessing(false)
    }
  }

  async function reloadProducts() {
    try {
      const data = await productApi.list(search || undefined, 'active', token ?? undefined)
      setProducts(data)
    } catch {
      // abaikan — list akan refresh saat search berubah
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <h2>POS</h2>
      </div>

      <div className="pos-layout">
        {/* ===== Product Area ===== */}
        <div className="pos-products">
          <input
            type="search"
            className="search-input"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {error && <p className="form-error">{error}</p>}
          {loading ? (
            <p className="muted">Loading products...</p>
          ) : products.length === 0 ? (
            <p className="muted">No active products found.</p>
          ) : (
            <div className="product-grid">
              {products.map((p) => {
                const disabled = p.stock <= 0
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="product-card"
                    disabled={disabled}
                    onClick={() => addItem(p)}
                  >
                    <span className="product-name">{p.name}</span>
                    <span className="product-code">{p.code}</span>
                    <span className="product-price">{formatRupiah(p.price)}</span>
                    <span className={`product-stock ${disabled ? 'out' : ''}`}>
                      Stock: {p.stock}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* ===== Cart Area ===== */}
        <div className="pos-cart">
          <h3>Cart</h3>

          {items.length === 0 ? (
            <p className="muted">Cart masih kosong.</p>
          ) : (
            <>
              <ul className="cart-list">
                {items.map((i) => (
                  <li key={i.product.id} className="cart-item">
                    <div className="cart-item-info">
                      <span className="cart-item-name">{i.product.name}</span>
                      <span className="cart-item-price">
                        {formatRupiah(i.product.price)} × {i.quantity}
                      </span>
                    </div>
                    <div className="cart-item-actions">
                      <button
                        type="button"
                        onClick={() => updateQuantity(i.product.id, i.quantity - 1)}
                        disabled={i.quantity <= 1}
                      >
                        −
                      </button>
                      <span className="cart-qty">{i.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(i.product.id, i.quantity + 1)}
                        disabled={i.quantity >= i.product.stock}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="cart-remove"
                        onClick={() => removeItem(i.product.id)}
                        title="Remove item"
                      >
                        ✕
                      </button>
                    </div>
                    <span className="cart-item-subtotal">{formatRupiah(i.product.price * i.quantity)}</span>
                  </li>
                ))}
              </ul>

              <div className="cart-totals">
                <div className="cart-total-row">
                  <span>Total Items</span>
                  <span>{totalItems}</span>
                </div>
                <div className="cart-total-row total">
                  <span>Total</span>
                  <span>{formatRupiah(subtotal)}</span>
                </div>
              </div>

              {/* ===== Payment Area (Fase 6) ===== */}
              <div className="payment-area">
                <label htmlFor="payment">Payment</label>
                <input
                  id="payment"
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="Enter payment amount"
                  value={payment}
                  onChange={(e) => setPayment(e.target.value)}
                />
                <div className="payment-row">
                  <span>Change</span>
                  <span className={change < 0 ? 'change-negative' : ''}>{formatRupiah(Math.max(change, 0))}</span>
                </div>
                {change < 0 && <p className="payment-warning">Payment is less than total.</p>}
                {checkoutError && <p className="form-error">{checkoutError}</p>}
              </div>

              <button
                type="button"
                className="btn-primary btn-checkout"
                disabled={!canCheckout}
                onClick={() => void handleCheckout()}
              >
                {processing ? 'Processing...' : 'Checkout'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* ===== Receipt Modal ===== */}
      {receipt && (
        <div className="modal-overlay">
          <div className="modal receipt-modal">
            <h3>Transaction Complete</h3>
            <p className="receipt-number">{receipt.transaction_number}</p>
            {receipt.duplicate ? (
              <p className="form-success">This transaction was already processed.</p>
            ) : (
              <>
                <div className="receipt-row">
                  <span>Total</span>
                  <span>{formatRupiah(receipt.total)}</span>
                </div>
                <div className="receipt-row">
                  <span>Payment</span>
                  <span>{formatRupiah(receipt.payment)}</span>
                </div>
                <div className="receipt-row">
                  <span>Change</span>
                  <span>{formatRupiah(receipt.change)}</span>
                </div>
                <div className="receipt-row">
                  <span>Status</span>
                  <span>{receipt.status}</span>
                </div>
              </>
            )}
            <button
              type="button"
              className="btn-primary"
              onClick={() => setReceipt(null)}
            >
              New Transaction
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

export default PosPage
