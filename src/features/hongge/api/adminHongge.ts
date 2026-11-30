import type { AdjustStockRequest, Hongge, UpdateHonggeRequest } from '@/features/hongge/types'
import { api } from '@/shared/lib/axios'

export async function updateHongge(id: number, payload: UpdateHonggeRequest) {
	const { data } = await api.put<Hongge>(`/api/v1/admin/hongges/${id}`, payload)
	return data
}

export async function adjustHonggeStock(id: number, payload: AdjustStockRequest) {
	const { data } = await api.post<Hongge>(`/api/v1/admin/hongges/${id}/stock`, payload)
	return data
}
