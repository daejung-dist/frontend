import { MAX_ORDER_QUANTITY } from '@/features/order/constants'

// 회원가입 때 "[우편번호] 주소 상세주소" 한 줄로 저장한 기본 배송지를 주문서 칸에 나눠 넣는다.
// 상세주소는 주소와 구분할 수 없어 주소 칸에 함께 들어간다
export function parseDefaultShippingAddress(value: string | null | undefined) {
	const match = value?.trim().match(/^\[(\d{5})\]\s*(.+)$/)
	if (!match) {
		return { zonecode: '', address: '' }
	}
	return { zonecode: match[1], address: match[2] }
}

// 주소창에서 온 값이라 그대로 믿지 않고, 서버와 같은 범위인지 먼저 확인한다
export function parseOrderQuery(searchParams: URLSearchParams) {
	const honggeId = Number(searchParams.get('honggeId'))
	const quantity = Number(searchParams.get('quantity'))

	if (!Number.isSafeInteger(honggeId) || honggeId <= 0) {
		return null
	}
	if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_ORDER_QUANTITY) {
		return null
	}
	return { honggeId, quantity }
}

export function formatPrice(amount: number) {
	return `${amount.toLocaleString()}원`
}

// 서버 시간은 시간대 없는 문자열(2026-11-27T14:03:00)로 오므로 문자열을 잘라 그대로 보여 준다
export function formatOrderDateTime(value: string) {
	return `${value.slice(0, 10).replaceAll('-', '.')} ${value.slice(11, 16)}`
}
