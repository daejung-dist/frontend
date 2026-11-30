import type {
	CancelOrderRequest,
	CreateOrderRequest,
	CreateOrderResponse,
	OrderDetail,
	OrderSummary,
} from '@/features/order/types'
import { api } from '@/shared/lib/axios'

// 주문번호는 사용자 입력이나 주소창에서 올 수 있으므로 경로에 넣기 전에 인코딩한다
const orderPath = (orderNumber: string) => `/api/v1/orders/${encodeURIComponent(orderNumber)}`

export async function createOrder(payload: CreateOrderRequest) {
	const { data } = await api.post<CreateOrderResponse>('/api/v1/orders', payload)
	return data
}

export async function getMyOrders() {
	const { data } = await api.get<OrderSummary[]>('/api/v1/orders')
	return data
}

export async function getMyOrder(orderNumber: string) {
	const { data } = await api.get<OrderDetail>(orderPath(orderNumber))
	return data
}

// 입금 전 취소는 payload 없이 호출한다
export async function cancelMyOrder(orderNumber: string, payload?: CancelOrderRequest) {
	const { data } = await api.post<OrderDetail>(`${orderPath(orderNumber)}/cancel`, payload)
	return data
}
