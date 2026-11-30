import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import OrderStatusBadge from '@/features/order/components/OrderStatusBadge'
import { useMyOrders } from '@/features/order/hooks/useMyOrders'
import { formatOrderDateTime, formatPrice } from '@/features/order/utils'

function EmptyBox({ children }: { children: ReactNode }) {
	return <div className="mt-6 border border-[#c8d3d7] bg-white px-5 py-8 text-center">{children}</div>
}

function OrderListPage() {
	const { data: orders, isPending, isError } = useMyOrders()

	const renderContent = () => {
		if (isError) {
			return (
				<EmptyBox>
					<p className="text-sm font-bold text-brand-crab" role="alert">
						주문 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
					</p>
				</EmptyBox>
			)
		}
		if (isPending) {
			return (
				<EmptyBox>
					<p className="text-sm text-[#606b70]" role="status">
						주문 목록을 불러오고 있습니다.
					</p>
				</EmptyBox>
			)
		}
		if (orders.length === 0) {
			return (
				<EmptyBox>
					<p className="text-sm text-[#606b70]">주문한 상품이 없습니다.</p>
					<Link className="mt-3 inline-block text-sm font-bold text-brand-ocean underline" to="/products">
						상품 보러 가기
					</Link>
				</EmptyBox>
			)
		}
		return (
			<ul className="mt-6 border-t-2 border-black">
				{orders.map((order) => (
					<li className="border-b border-[#c8d3d7]" key={order.orderNumber}>
						<Link
							className="flex items-center gap-4 bg-white px-4 py-4 hover:bg-[#f8f8f6] max-[520px]:px-3"
							to={`/mypage/orders/${encodeURIComponent(order.orderNumber)}`}
						>
							<div className="min-w-0 flex-1">
								<div className="flex flex-wrap items-center gap-x-2 text-xs text-[#606b70]">
									<span>{formatOrderDateTime(order.orderedAt)}</span>
									<span>주문번호 {order.orderNumber}</span>
								</div>
								<p className="mt-1 truncate text-base font-bold text-black">
									{order.representativeItemName}
									{order.itemCount > 1 && ` 외 ${order.itemCount - 1}건`}
								</p>
								<p className="mt-1 text-sm font-bold text-black">{formatPrice(order.totalAmount)}</p>
							</div>
							<OrderStatusBadge status={order.status} />
							<ChevronRight aria-hidden="true" className="shrink-0 text-[#9da9ad]" size={18} />
						</Link>
					</li>
				))}
			</ul>
		)
	}

	return (
		<section aria-labelledby="order-list-title">
			<h1 className="text-2xl font-black tracking-[-1px] text-black" id="order-list-title">
				주문목록/배송조회
			</h1>
			{renderContent()}
		</section>
	)
}

export default OrderListPage
