import { useMutation, useQueryClient } from '@tanstack/react-query'

import { adjustHonggeStock, updateHongge } from '@/features/hongge/api/adminHongge'
import type { AdjustStockRequest, UpdateHonggeRequest } from '@/features/hongge/types'

// 상품 목록(['hongges'])과 상세(['hongges', id])가 같은 접두어라 한 번에 무효화된다
const HONGGE_QUERY_KEY = ['hongges']

export function useUpdateHongge() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: ({ id, payload }: { id: number; payload: UpdateHonggeRequest }) => updateHongge(id, payload),
		onSettled: () => queryClient.invalidateQueries({ queryKey: HONGGE_QUERY_KEY }),
	})
}

export function useAdjustHonggeStock() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: ({ id, payload }: { id: number; payload: AdjustStockRequest }) => adjustHonggeStock(id, payload),
		// 실패(재고 부족)해도 그 사이 주문으로 바뀐 최신 재고를 다시 보여 준다
		onSettled: () => queryClient.invalidateQueries({ queryKey: HONGGE_QUERY_KEY }),
	})
}
