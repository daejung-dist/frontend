import { useQuery } from '@tanstack/react-query'

import { getMyOrders } from '@/features/order/api/order'
import { orderQueryKeys } from '@/features/order/hooks/orderQueryKeys'

export function useMyOrders() {
	return useQuery({
		queryKey: orderQueryKeys.myLists(),
		queryFn: getMyOrders,
	})
}
