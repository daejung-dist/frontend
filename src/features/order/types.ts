// 서버 시간(LocalDateTime)은 시간대 없는 문자열로 온다. 예: 2026-11-27T14:03:00
type ServerDateTime = string

export type OrderStatus = 'PENDING_DEPOSIT' | 'PAID' | 'PREPARING' | 'SHIPPING' | 'DELIVERED' | 'CANCELED'

export type CancelReason = 'CUSTOMER' | 'ADMIN' | 'DEPOSIT_EXPIRED'

export interface DepositAccount {
	bankName: string
	accountNumber: string
	accountHolder: string
}

// 주문 생성. 가격은 보내지 않는다. 금액은 서버가 DB 가격으로 계산한다
export interface CreateOrderItem {
	honggeId: number
	quantity: number
}

export interface ShippingRequest {
	recipientName: string
	recipientPhone: string
	zonecode: string
	address: string
	detailAddress?: string
	deliveryMemo?: string
}

export interface CreateOrderRequest {
	items: CreateOrderItem[]
	shipping: ShippingRequest
	depositorName: string
}

export interface CreateOrderResponse {
	orderNumber: string
	totalAmount: number
	depositorName: string
	depositDeadline: ServerDateTime
	depositAccount: DepositAccount
}

// 주문 조회
export interface OrderSummary {
	orderNumber: string
	status: OrderStatus
	representativeItemName: string
	itemCount: number
	totalAmount: number
	orderedAt: ServerDateTime
}

export interface OrderItem {
	honggeId: number
	honggeName: string
	unitPrice: number
	quantity: number
	subtotal: number
}

export interface Shipping {
	recipientName: string
	recipientPhone: string
	zonecode: string
	address: string
	detailAddress: string | null
	deliveryMemo: string | null
}

// 고객 화면용 환불 계좌. 계좌번호는 끝 4자리만 보인다
export interface MaskedRefundAccount {
	bankName: string
	maskedAccountNumber: string
	accountHolder: string
}

export interface OrderDetail {
	orderNumber: string
	status: OrderStatus
	items: OrderItem[]
	itemsAmount: number
	shippingFee: number
	totalAmount: number
	shipping: Shipping
	depositorName: string
	depositDeadline: ServerDateTime
	// 입금 대기 상태일 때만 내려온다
	depositAccount: DepositAccount | null
	refundAccount: MaskedRefundAccount | null
	courier: string | null
	trackingNumber: string | null
	cancelReason: CancelReason | null
	orderedAt: ServerDateTime
	paidAt: ServerDateTime | null
	shippedAt: ServerDateTime | null
	deliveredAt: ServerDateTime | null
	canceledAt: ServerDateTime | null
}

// 고객 취소. 입금 전 취소는 본문 없이, 결제 완료 주문은 환불 계좌를 담아 보낸다
export interface RefundAccountRequest {
	bankName: string
	accountNumber: string
	accountHolder: string
}

export interface CancelOrderRequest {
	refundAccount: RefundAccountRequest
}

// 관리자
export interface AdminOrderSummary extends OrderSummary {
	depositorName: string
	recipientName: string
	depositDeadline: ServerDateTime
}

export interface AdminOrderPage {
	orders: AdminOrderSummary[]
	page: number
	size: number
	totalElements: number
	totalPages: number
}

export interface AdminOrderListParams {
	page: number
	size: number
	status?: OrderStatus
	keyword?: string
}

export interface Orderer {
	name: string
	email: string
	phoneNumber: string
}

export interface AdminOrderDetail {
	order: OrderDetail
	// 환불 이체용 전체 계좌번호. 관리자 API에서만 내려온다
	refundAccount: RefundAccountRequest | null
	// 탈퇴한 회원이면 null
	orderer: Orderer | null
}

export interface ShipOrderRequest {
	courier: string
	trackingNumber: string
}
