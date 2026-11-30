export interface Hongge {
	id: number
	name: string
	description: string
	price: number
	quantity: number
	thumbnailUrl: string
}

// 관리자 상품 정보 수정. 재고는 동시 주문과 겹치지 않도록 증감 API로만 바꾼다
export interface UpdateHonggeRequest {
	name: string
	price: number
	description?: string
}

// 양수는 입고, 음수는 차감
export interface AdjustStockRequest {
	change: number
}
