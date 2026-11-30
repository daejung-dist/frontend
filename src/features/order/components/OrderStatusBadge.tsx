import { ORDER_STATUS_LABEL } from '@/features/order/constants'
import type { OrderStatus } from '@/features/order/types'

const STATUS_CLASS_NAME: Record<OrderStatus, string> = {
	PENDING_DEPOSIT: 'border-brand-crab text-brand-crab',
	PAID: 'border-brand-ocean text-brand-ocean',
	PREPARING: 'border-brand-ocean text-brand-ocean',
	SHIPPING: 'border-brand-ocean-deep text-brand-ocean-deep',
	DELIVERED: 'border-[#49545a] text-[#49545a]',
	CANCELED: 'border-[#9da9ad] text-[#9da9ad]',
}

function OrderStatusBadge({ status }: { status: OrderStatus }) {
	return (
		<span
			className={`inline-block border px-2 py-0.5 text-xs font-bold whitespace-nowrap ${STATUS_CLASS_NAME[status]}`}
		>
			{ORDER_STATUS_LABEL[status]}
		</span>
	)
}

export default OrderStatusBadge
