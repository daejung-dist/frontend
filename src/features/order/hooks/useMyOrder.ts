import { isAxiosError } from 'axios'
import { useQuery } from '@tanstack/react-query'

import { getMyOrder } from '@/features/order/api/order'
import { orderQueryKeys } from '@/features/order/hooks/orderQueryKeys'

export function useMyOrder(orderNumber: string) {
	return useQuery({
		queryKey: orderQueryKeys.myDetail(orderNumber),
		queryFn: () => getMyOrder(orderNumber),
		enabled: orderNumber.length > 0,
		// 없거나 남의 주문(404)은 다시 시도해도 결과가 같으므로 바로 실패시킨다
		retry: (failureCount, error) => !(isAxiosError(error) && error.response?.status === 404) && failureCount < 2,
	})
}
