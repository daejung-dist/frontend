import { useMutation, useQueryClient } from '@tanstack/react-query'

import { orderQueryKeys } from '@/features/order/hooks/orderQueryKeys'
import type { AdminOrderDetail } from '@/features/order/types'

// 입금 확인·상품 준비·배송 시작·배송 완료·취소가 모두 "처리 후 주문 상세를 돌려받는" 같은 모양이라 하나로 묶는다
export function useAdminOrderAction() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: (action: () => Promise<AdminOrderDetail>) => action(),
		onSuccess: (detail) => {
			queryClient.setQueryData(orderQueryKeys.adminDetail(detail.order.orderNumber), detail)
			// 목록의 상태와 고객 화면 캐시도 바뀌었으므로 다시 불러오게 한다
			void queryClient.invalidateQueries({ queryKey: orderQueryKeys.adminLists() })
			void queryClient.invalidateQueries({ queryKey: [...orderQueryKeys.all, 'my'] })
		},
	})
}
