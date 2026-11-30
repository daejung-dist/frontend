import { isAxiosError } from 'axios'
import { useQuery } from '@tanstack/react-query'

import { getAdminOrder } from '@/features/order/api/adminOrder'
import { orderQueryKeys } from '@/features/order/hooks/orderQueryKeys'

export function useAdminOrder(orderNumber: string) {
	return useQuery({
		queryKey: orderQueryKeys.adminDetail(orderNumber),
		queryFn: () => getAdminOrder(orderNumber),
		enabled: orderNumber.length > 0,
		retry: (failureCount, error) =>
			!(isAxiosError(error) && [403, 404].includes(error.response?.status ?? 0)) && failureCount < 2,
	})
}
