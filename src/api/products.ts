import { api } from './client'
import type { Product } from '../types'

export const productApi = {
  list: (search?: string, token?: string) =>
    api.get<Product[]>(`/products${search ? `?search=${encodeURIComponent(search)}` : ''}`, token),
  create: (data: Partial<Product>, token?: string) => api.post<Product>('/products', data, token),
  update: (id: number, data: Partial<Product>, token?: string) => api.put<Product>(`/products/${id}`, data, token),
  deactivate: (id: number, token?: string) => api.delete<Product>(`/products/${id}`, token),
}
