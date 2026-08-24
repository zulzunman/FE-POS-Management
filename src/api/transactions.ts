import { api } from './client'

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

export const transactionApi = {
  checkout: (data: CheckoutRequest, token?: string) => api.post<CheckoutResponse>('/transactions', data, token),
}
