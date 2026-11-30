import { keepPreviousData, useQuery } from '@tanstack/react-query'

import { getAdminOrders } from '@/features/order/api/adminOrder'
import { orderQueryKeys } from '@/features/order/hooks/orderQueryKeys'
import type { AdminOrderListParams } from '@/features/order/types'

export function useAdminOrders(params: AdminOrderListParams) {
	return useQuery({
		queryKey: orderQueryKeys.adminList(params),
		queryFn: () => getAdminOrders(params),
		// 탭이나 페이지를 바꿀 때 표가 비었다가 다시 채워지며 깜빡이지 않도록 이전 결과를 유지한다
		placeholderData: keepPreviousData,
	})
}
