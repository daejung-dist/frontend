import { useMutation, useQueryClient } from '@tanstack/react-query'

import { createOrder } from '@/features/order/api/order'
import { orderQueryKeys } from '@/features/order/hooks/orderQueryKeys'

export function useCreateOrder() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: createOrder,
		onSuccess: () => {
			// 마이페이지 주문 목록에 새 주문이 바로 보이도록 한다
			void queryClient.invalidateQueries({ queryKey: orderQueryKeys.all })
		},
	})
}
