import { useMutation, useQueryClient } from '@tanstack/react-query'

import { cancelMyOrder } from '@/features/order/api/order'
import { orderQueryKeys } from '@/features/order/hooks/orderQueryKeys'
import type { CancelOrderRequest } from '@/features/order/types'

interface CancelMyOrderVariables {
	orderNumber: string
	payload?: CancelOrderRequest
}

export function useCancelMyOrder() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: ({ orderNumber, payload }: CancelMyOrderVariables) => cancelMyOrder(orderNumber, payload),
		onSuccess: (order) => {
			// 응답이 취소된 주문 상세라 다시 조회하지 않고 바로 화면에 반영한다
			queryClient.setQueryData(orderQueryKeys.myDetail(order.orderNumber), order)
			void queryClient.invalidateQueries({ queryKey: orderQueryKeys.myLists() })
		},
		onError: (_error, { orderNumber }) => {
			// 409는 그 사이 주문 상태가 바뀐 경우라 최신 상태를 다시 불러온다
			void queryClient.invalidateQueries({ queryKey: orderQueryKeys.myDetail(orderNumber) })
		},
	})
}
