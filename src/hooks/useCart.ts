import { useState } from 'react'
import type { CartItem, Product } from '../types'

// PRD §8: qty > 0 dan qty ≤ stok; §16 #9: harga snapshot dari produk saat ditambahkan
export function useCart() {
  const [items, setItems] = useState<CartItem[]>([])

  function addItem(product: Product) {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id)
      if (existing) {
        // Naikkan qty bila stok mencukupi
        if (existing.quantity + 1 > product.stock) {
          return prev
        }
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      }
      // Produk nonaktif atau stok habis tidak bisa ditambahkan
      if (product.status !== 'active' || product.stock <= 0) {
        return prev
      }
      return [...prev, { product, quantity: 1 }]
    })
  }

  function updateQuantity(productId: number, quantity: number) {
    setItems((prev) =>
      prev.map((i) => {
        if (i.product.id !== productId) return i
        if (quantity <= 0) return i // minimal 1 — hapus via remove
        if (quantity > i.product.stock) return i // tolak melebihi stok
        return { ...i, quantity }
      })
    )
  }

  function removeItem(productId: number) {
    setItems((prev) => prev.filter((i) => i.product.id !== productId))
  }

  function clear() {
    setItems([])
  }

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0)

  return { items, addItem, updateQuantity, removeItem, clear, subtotal, totalItems }
}
