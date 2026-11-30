import type { AdminOrderDetail, AdminOrderListParams, AdminOrderPage, ShipOrderRequest } from '@/features/order/types'
import { api } from '@/shared/lib/axios'

const adminOrderPath = (orderNumber: string) => `/api/v1/admin/orders/${encodeURIComponent(orderNumber)}`

export async function getAdminOrders({ page, size, status, keyword }: AdminOrderListParams) {
	const { data } = await api.get<AdminOrderPage>('/api/v1/admin/orders', {
		params: { page, size, status: status || undefined, keyword: keyword?.trim() || undefined },
	})
	return data
}

export async function getAdminOrder(orderNumber: string) {
	const { data } = await api.get<AdminOrderDetail>(adminOrderPath(orderNumber))
	return data
}

export async function confirmDeposit(orderNumber: string) {
	const { data } = await api.post<AdminOrderDetail>(`${adminOrderPath(orderNumber)}/confirm-deposit`)
	return data
}

export async function startPreparing(orderNumber: string) {
	const { data } = await api.post<AdminOrderDetail>(`${adminOrderPath(orderNumber)}/prepare`)
	return data
}

export async function shipOrder(orderNumber: string, payload: ShipOrderRequest) {
	const { data } = await api.post<AdminOrderDetail>(`${adminOrderPath(orderNumber)}/ship`, payload)
	return data
}

export async function deliverOrder(orderNumber: string) {
	const { data } = await api.post<AdminOrderDetail>(`${adminOrderPath(orderNumber)}/deliver`)
	return data
}

export async function cancelOrderByAdmin(orderNumber: string) {
	const { data } = await api.post<AdminOrderDetail>(`${adminOrderPath(orderNumber)}/cancel`)
	return data
}
