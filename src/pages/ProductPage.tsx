import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { productApi } from '../api/products'
import type { Product } from '../types'
import { formatRupiah } from '../utils/format'

interface ProductForm {
  code: string
  name: string
  price: string
  stock: string
}

const emptyForm: ProductForm = { code: '', name: '', price: '', stock: '' }

function ProductPage() {
  const { user, token } = useAuth()
  const isAdmin = user?.role === 'admin'

  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<ProductForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const data = await productApi.list(search || undefined, token ?? undefined)
      setProducts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(() => void load(), 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, token])

  function openCreate() {
    setEditingId(null)
    setForm(emptyForm)
    setFormError(null)
    setShowForm(true)
  }

  function openEdit(p: Product) {
    setEditingId(p.id)
    setForm({ code: p.code, name: p.name, price: String(p.price), stock: String(p.stock) })
    setFormError(null)
    setShowForm(true)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFormError(null)
    try {
      const payload = {
        code: form.code.trim(),
        name: form.name.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
      }
      if (editingId === null) {
        await productApi.create(payload, token ?? undefined)
        setMessage('Product created successfully.')
      } else {
        await productApi.update(editingId, payload, token ?? undefined)
        setMessage('Product updated successfully.')
      }
      setShowForm(false)
      await load()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save product.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeactivate(p: Product) {
    if (!window.confirm(`Deactivate product "${p.name}"?`)) return
    try {
      await productApi.deactivate(p.id, token ?? undefined)
      setMessage('Product deactivated.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to deactivate product.')
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <h2>Products</h2>
        {isAdmin && (
          <button type="button" className="btn-primary" onClick={openCreate}>
            Add Product
          </button>
        )}
      </div>

      <input
        type="search"
        className="search-input"
        placeholder="Search by name or code..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {message && (
        <p className="form-success" onClick={() => setMessage(null)}>
          {message}
        </p>
      )}
      {error && (
        <p className="form-error" onClick={() => setError(null)}>
          {error}
        </p>
      )}

      {loading ? (
        <p className="muted">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="muted">No products found.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              {isAdmin && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.code}</td>
                <td>{p.name}</td>
                <td>{formatRupiah(p.price)}</td>
                <td>{p.stock}</td>
                <td>
                  <span className={`badge badge-${p.status}`}>{p.status}</span>
                </td>
                {isAdmin && (
                  <td className="actions">
                    <button type="button" className="btn-secondary" onClick={() => openEdit(p)}>
                      Edit
                    </button>
                    <button type="button" className="btn-danger" onClick={() => void handleDeactivate(p)}>
                      Deactivate
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showForm && (
        <div className="modal-overlay">
          <form className="modal" onSubmit={handleSubmit}>
            <h3>{editingId === null ? 'Add Product' : 'Edit Product'}</h3>

            <label htmlFor="code">Code</label>
            <input id="code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />

            <label htmlFor="name">Name</label>
            <input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />

            <label htmlFor="price">Price</label>
            <input id="price" type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />

            <label htmlFor="stock">Stock</label>
            <input id="stock" type="number" min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />

            {formError && <p className="form-error">{formError}</p>}

            <div className="modal-actions">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  )
}

export default ProductPage
