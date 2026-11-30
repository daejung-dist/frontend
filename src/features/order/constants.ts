import type { CancelReason, OrderStatus } from '@/features/order/types'

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
	PENDING_DEPOSIT: '입금 대기',
	PAID: '결제 완료',
	PREPARING: '상품 준비중',
	SHIPPING: '배송중',
	DELIVERED: '배송 완료',
	CANCELED: '주문 취소',
}

export const CANCEL_REASON_LABEL: Record<CancelReason, string> = {
	CUSTOMER: '고객 요청',
	ADMIN: '판매자 취소',
	DEPOSIT_EXPIRED: '입금 기한 만료',
}

// 관리자 목록의 상태 탭 순서
export const ORDER_STATUSES: OrderStatus[] = [
	'PENDING_DEPOSIT',
	'PAID',
	'PREPARING',
	'SHIPPING',
	'DELIVERED',
	'CANCELED',
]

// 서버 검증과 같은 값. 화면에서 먼저 막고, 최종 판단은 서버가 한다
export const MAX_ORDER_QUANTITY = 99

// 고객이 직접 취소할 수 있는 상태. 결제 완료 주문은 환불 계좌가 필요하다
export const CUSTOMER_CANCELABLE_STATUSES: OrderStatus[] = ['PENDING_DEPOSIT', 'PAID']

// 주문 상세 상단에 보여 줄 현재 상태 안내
export const ORDER_STATUS_DESCRIPTION: Record<OrderStatus, string> = {
	PENDING_DEPOSIT: '입금 기한까지 입금해 주세요.',
	PAID: '입금이 확인되었습니다. 곧 상품 준비를 시작합니다.',
	PREPARING: '상품을 준비하고 있습니다.',
	SHIPPING: '상품이 배송 중입니다.',
	DELIVERED: '배송이 완료되었습니다.',
	CANCELED: '취소된 주문입니다.',
}
