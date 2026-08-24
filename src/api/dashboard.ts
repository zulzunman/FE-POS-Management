import { api } from './client'
import type { DashboardSummary } from '../types'

export const dashboardApi = {
  summary: (token?: string) => api.get<DashboardSummary>('/dashboard/summary', token),
}
