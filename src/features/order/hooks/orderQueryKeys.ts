import type { AdminOrderListParams } from '@/features/order/types'

// 주문을 만들거나 상태를 바꾼 뒤 관련 목록·상세를 한 번에 무효화할 수 있도록 키를 계층으로 둔다
export const orderQueryKeys = {
	all: ['orders'] as const,
	myLists: () => [...orderQueryKeys.all, 'my', 'list'] as const,
	myDetail: (orderNumber: string) => [...orderQueryKeys.all, 'my', 'detail', orderNumber] as const,
	admin: () => [...orderQueryKeys.all, 'admin'] as const,
	adminLists: () => [...orderQueryKeys.admin(), 'list'] as const,
	adminList: (params: AdminOrderListParams) => [...orderQueryKeys.adminLists(), params] as const,
	adminDetail: (orderNumber: string) => [...orderQueryKeys.admin(), 'detail', orderNumber] as const,
}
