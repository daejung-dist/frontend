import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'

import OrderStatusBadge from '@/features/order/components/OrderStatusBadge'
import { ORDER_STATUS_LABEL, ORDER_STATUSES } from '@/features/order/constants'
import { useAdminOrders } from '@/features/order/hooks/useAdminOrders'
import type { OrderStatus } from '@/features/order/types'
import { formatOrderDateTime, formatPrice } from '@/features/order/utils'
import Pagination from '@/shared/components/ui/Pagination'

const PAGE_SIZE = 20
const MAX_KEYWORD_LENGTH = 50

const toPage = (value: string | null) => {
	const page = Number(value)
	return Number.isInteger(page) && page > 0 ? page : 1
}

// 주소창 값이 잘못돼도 서버로 이상한 값을 보내지 않도록 아는 상태만 받는다
const toStatus = (value: string | null) => ORDER_STATUSES.find((status) => status === value)

const tabClassName = (active: boolean) =>
	`border-b-2 px-3 py-2 text-sm font-bold whitespace-nowrap ${
		active ? 'border-brand-ocean-deep text-brand-ocean-deep' : 'border-transparent text-[#606b70] hover:text-black'
	}`

function AdminOrderListPage() {
	// 상세에서 뒤로 왔을 때 보던 탭·페이지·검색어가 유지되도록 주소에 담는다
	const [searchParams, setSearchParams] = useSearchParams()
	const page = toPage(searchParams.get('page'))
	const status = toStatus(searchParams.get('status'))
	const keyword = (searchParams.get('keyword') ?? '').slice(0, MAX_KEYWORD_LENGTH)
	const [keywordInput, setKeywordInput] = useState(keyword)

	const ordersQuery = useAdminOrders({ page, size: PAGE_SIZE, status, keyword })
	const orders = ordersQuery.data?.orders ?? []

	const updateParams = (next: { page: number; status?: OrderStatus; keyword: string }) => {
		const params = new URLSearchParams()
		if (next.page > 1) params.set('page', String(next.page))
		if (next.status) params.set('status', next.status)
		if (next.keyword) params.set('keyword', next.keyword)
		setSearchParams(params)
	}

	const handleSearch = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		updateParams({ page: 1, status, keyword: keywordInput.trim() })
	}

	const emptyMessage = (() => {
		if (ordersQuery.isPending) return '주문을 불러오고 있습니다.'
		if (ordersQuery.isError) return '주문을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
		return keyword ? '검색 결과가 없습니다.' : '주문이 없습니다.'
	})()

	return (
		<section className="p-6 max-[700px]:p-4" aria-labelledby="admin-orders-title">
			<div className="flex flex-wrap items-end justify-between gap-3">
				<h1 className="text-2xl font-black tracking-[-1px] text-black" id="admin-orders-title">
					주문 관리
				</h1>
				{ordersQuery.data && (
					<p className="text-sm text-[#606b70]">
						총 <strong className="text-black">{ordersQuery.data.totalElements.toLocaleString()}</strong>건
					</p>
				)}
			</div>

			<nav className="mt-4 flex overflow-x-auto border-b border-[#c8d3d7]" aria-label="주문 상태">
				<button className={tabClassName(!status)} type="button" onClick={() => updateParams({ page: 1, keyword })}>
					전체
				</button>
				{ORDER_STATUSES.map((item) => (
					<button
						className={tabClassName(status === item)}
						key={item}
						type="button"
						aria-current={status === item ? 'page' : undefined}
						onClick={() => updateParams({ page: 1, status: item, keyword })}
					>
						{ORDER_STATUS_LABEL[item]}
					</button>
				))}
			</nav>

			<form className="mt-4 flex gap-2" onSubmit={handleSearch} role="search">
				<label className="sr-only" htmlFor="admin-order-keyword">
					주문 검색
				</label>
				<input
					className="h-10 min-w-0 flex-1 border border-[#9da9ad] bg-white px-3 text-sm outline-none focus:border-brand-ocean"
					id="admin-order-keyword"
					type="search"
					placeholder="주문번호, 입금자명, 받는 분"
					maxLength={MAX_KEYWORD_LENGTH}
					value={keywordInput}
					onChange={(event) => setKeywordInput(event.target.value)}
				/>
				<button
					className="shrink-0 border border-brand-ocean bg-brand-ocean px-5 text-sm font-bold text-white"
					type="submit"
				>
					검색
				</button>
			</form>

			<div className="mt-4 overflow-x-auto">
				<table className="w-full min-w-[860px] border-t-2 border-black text-sm">
					<thead className="bg-[#f8f8f6] text-[#49545a]">
						<tr>
							<th className="px-3 py-2.5 text-left font-bold">주문일시</th>
							<th className="px-3 py-2.5 text-left font-bold">주문번호</th>
							<th className="px-3 py-2.5 text-left font-bold">상품</th>
							<th className="px-3 py-2.5 text-left font-bold">입금자명</th>
							<th className="px-3 py-2.5 text-left font-bold">받는 분</th>
							<th className="px-3 py-2.5 text-right font-bold">금액</th>
							<th className="px-3 py-2.5 text-left font-bold">입금 기한</th>
							<th className="px-3 py-2.5 text-center font-bold">상태</th>
						</tr>
					</thead>
					<tbody>
						{orders.length === 0 ? (
							<tr>
								<td className="py-10 text-center text-[#606b70]" colSpan={8}>
									{emptyMessage}
								</td>
							</tr>
						) : (
							orders.map((order) => (
								<tr className="border-b border-[#e4e9eb] hover:bg-[#f8f8f6]" key={order.orderNumber}>
									<td className="px-3 py-3 whitespace-nowrap text-[#606b70]">{formatOrderDateTime(order.orderedAt)}</td>
									<td className="px-3 py-3 whitespace-nowrap">
										<Link
											className="font-bold text-brand-ocean-deep hover:underline"
											to={`/admin/orders/${encodeURIComponent(order.orderNumber)}`}
										>
											{order.orderNumber}
										</Link>
									</td>
									<td className="max-w-[200px] truncate px-3 py-3">
										{order.representativeItemName}
										{order.itemCount > 1 && ` 외 ${order.itemCount - 1}건`}
									</td>
									<td className="px-3 py-3 font-bold text-black">{order.depositorName}</td>
									<td className="px-3 py-3">{order.recipientName}</td>
									<td className="px-3 py-3 text-right font-bold whitespace-nowrap text-black">
										{formatPrice(order.totalAmount)}
									</td>
									<td className="px-3 py-3 whitespace-nowrap text-[#606b70]">
										{order.status === 'PENDING_DEPOSIT' ? formatOrderDateTime(order.depositDeadline) : '-'}
									</td>
									<td className="px-3 py-3 text-center">
										<OrderStatusBadge status={order.status} />
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			<div className="mt-6">
				<Pagination
					currentPage={page}
					totalPages={Math.max(1, ordersQuery.data?.totalPages ?? 1)}
					onChange={(next) => updateParams({ page: next, status, keyword })}
				/>
			</div>
		</section>
	)
}

export default AdminOrderListPage
