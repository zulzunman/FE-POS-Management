import { api } from './client'
import type { Product } from '../types'

export const productApi = {
  list: (search?: string, status?: string, token?: string) => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (status) params.set('status', status)
    const qs = params.toString()
    return api.get<Product[]>(`/products${qs ? `?${qs}` : ''}`, token)
  },
  create: (data: Partial<Product>, token?: string) => api.post<Product>('/products', data, token),
  update: (id: number, data: Partial<Product>, token?: string) => api.put<Product>(`/products/${id}`, data, token),
  deactivate: (id: number, token?: string) => api.delete<Product>(`/products/${id}`, token),
}
