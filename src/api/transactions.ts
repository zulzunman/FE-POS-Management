import { api } from './client'
import type { TransactionListResponse, TransactionDetail } from '../types'

export interface CheckoutRequest {
  items: { product_id: number; quantity: number }[]
  payment: number
  idempotency_key: string
}

export interface CheckoutResponse {
  id: number
  transaction_number: string
  total: number
  payment: number
  change: number
  status: string
  duplicate?: boolean
}

export interface TransactionListParams {
  date_from?: string
  date_to?: string
  search?: string
  page?: number
  page_size?: number
}

export const transactionApi = {
  checkout: (data: CheckoutRequest, token?: string) => api.post<CheckoutResponse>('/transactions', data, token),
  list: (params: TransactionListParams = {}, token?: string) => {
    const sp = new URLSearchParams()
    if (params.date_from) sp.set('date_from', params.date_from)
    if (params.date_to) sp.set('date_to', params.date_to)
    if (params.search) sp.set('search', params.search)
    if (params.page) sp.set('page', String(params.page))
    if (params.page_size) sp.set('page_size', String(params.page_size))
    const qs = sp.toString()
    return api.get<TransactionListResponse>(`/transactions${qs ? `?${qs}` : ''}`, token)
  },
  detail: (id: number, token?: string) => api.get<TransactionDetail>(`/transactions/${id}`, token),
}
