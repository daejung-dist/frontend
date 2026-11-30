import { isAxiosError } from 'axios'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import DepositGuide from '@/features/order/components/DepositGuide'
import OrderInfoRow from '@/features/order/components/OrderInfoRow'
import OrderStatusBadge from '@/features/order/components/OrderStatusBadge'
import RefundAccountForm from '@/features/order/components/RefundAccountForm'
import { CANCEL_REASON_LABEL, ORDER_STATUS_DESCRIPTION } from '@/features/order/constants'
import { useCancelMyOrder } from '@/features/order/hooks/useCancelMyOrder'
import { useMyOrder } from '@/features/order/hooks/useMyOrder'
import type { OrderDetail, RefundAccountRequest } from '@/features/order/types'
import { formatOrderDateTime, formatPrice } from '@/features/order/utils'
import { ORDER_PHONE } from '@/shared/constants/contact'

function DetailCard({ title, titleId, children }: { title: string; titleId: string; children: ReactNode }) {
	return (
		<section className="mt-4 border border-border-strong bg-white" aria-labelledby={titleId}>
			<h2
				className="border-b border-border-strong bg-[#f8f8f6] px-5 py-3 text-base font-black text-black max-[520px]:px-4"
				id={titleId}
			>
				{title}
			</h2>
			<div className="px-5 py-2 text-sm max-[520px]:px-4">{children}</div>
		</section>
	)
}

function getCancelErrorMessage(error: unknown) {
	if (isAxiosError(error)) {
		switch (error.response?.status) {
			case 400:
				return '환불 계좌 정보를 다시 확인해 주세요.'
			case 409:
				return '주문 상태가 바뀌어 취소할 수 없습니다. 최신 상태를 확인해 주세요.'
		}
	}
	return '주문을 취소하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

// 처리된 단계만 시간 순으로 보여 준다
function getTimeline(order: OrderDetail) {
	return [
		{ label: '주문', at: order.orderedAt },
		{ label: '입금 확인', at: order.paidAt },
		{ label: '배송 시작', at: order.shippedAt },
		{ label: '배송 완료', at: order.deliveredAt },
		{ label: '주문 취소', at: order.canceledAt },
	].filter((step): step is { label: string; at: string } => step.at !== null)
}

function CancelSection({ order }: { order: OrderDetail }) {
	const cancelOrder = useCancelMyOrder()
	const [isRefundFormOpen, setIsRefundFormOpen] = useState(false)
	const [errorMessage, setErrorMessage] = useState('')
	const isSubmitting = cancelOrder.isPending

	const cancel = (refundAccount?: RefundAccountRequest) => {
		setErrorMessage('')
		cancelOrder.mutate(
			{ orderNumber: order.orderNumber, payload: refundAccount && { refundAccount } },
			{
				onSuccess: () => setIsRefundFormOpen(false),
				onError: (error) => setErrorMessage(getCancelErrorMessage(error)),
			},
		)
	}

	const handleCancelClick = () => {
		if (order.status === 'PAID') {
			setIsRefundFormOpen(true)
			return
		}
		if (window.confirm('주문을 취소하시겠습니까? 취소한 주문은 되돌릴 수 없습니다.')) {
			cancel()
		}
	}

	if (order.status === 'CANCELED' || order.status === 'DELIVERED') {
		return null
	}

	// 상품 준비가 시작되면 고객이 직접 취소할 수 없다. 판매자와 상의해야 한다
	if (order.status !== 'PENDING_DEPOSIT' && order.status !== 'PAID') {
		return (
			<p className="mt-4 border border-[#d5dfe3] bg-[#f8f8f6] px-4 py-3 text-sm text-[#49545a]">
				상품 준비가 시작되어 직접 취소할 수 없습니다. 취소·반품은{' '}
				<a className="font-bold text-brand-ocean-deep underline" href={`tel:${ORDER_PHONE}`}>
					{ORDER_PHONE}
				</a>
				로 문의해 주세요.
			</p>
		)
	}

	return (
		<div className="mt-4">
			{!isRefundFormOpen && (
				<div className="flex justify-end">
					<button
						className="border border-[#9da9ad] bg-white px-4 py-2 text-sm font-bold text-[#49545a] hover:border-brand-crab hover:text-brand-crab disabled:opacity-50"
						type="button"
						disabled={isSubmitting}
						onClick={handleCancelClick}
					>
						{isSubmitting ? '취소하는 중...' : '주문 취소'}
					</button>
				</div>
			)}
			{isRefundFormOpen && (
				<RefundAccountForm
					defaultHolder={order.depositorName}
					isSubmitting={isSubmitting}
					onSubmit={(account) => cancel(account)}
					onCancel={() => setIsRefundFormOpen(false)}
				/>
			)}
			{errorMessage && (
				<p className="mt-3 text-right text-sm font-bold text-brand-crab" role="alert">
					{errorMessage}
				</p>
			)}
		</div>
	)
}

function OrderDetailPage() {
	const { orderNumber = '' } = useParams()
	const { data: order, error, isError } = useMyOrder(orderNumber)

	const backLink = (
		<Link
			className="inline-flex items-center gap-1 text-sm font-bold text-[#49545a] hover:underline"
			to="/mypage/orders"
		>
			<ChevronLeft aria-hidden="true" size={16} />
			주문 목록
		</Link>
	)

	if (isError) {
		const notFound = isAxiosError(error) && error.response?.status === 404
		return (
			<section>
				{backLink}
				<p className="mt-6 border border-[#c8d3d7] bg-white px-5 py-8 text-center text-sm text-[#606b70]" role="alert">
					{notFound ? '주문을 찾을 수 없습니다.' : '주문 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'}
				</p>
			</section>
		)
	}

	if (!order) {
		return (
			<section>
				{backLink}
				<p className="mt-6 text-sm text-[#606b70]" role="status">
					주문 정보를 불러오고 있습니다.
				</p>
			</section>
		)
	}

	return (
		<section aria-labelledby="order-detail-title">
			{backLink}
			<div className="mt-3 flex flex-wrap items-center gap-3">
				<h1 className="text-2xl font-black tracking-[-1px] text-black" id="order-detail-title">
					주문 상세
				</h1>
				<OrderStatusBadge status={order.status} />
			</div>
			<p className="mt-1 text-sm text-[#606b70]">
				주문번호 {order.orderNumber} · {formatOrderDateTime(order.orderedAt)}
			</p>
			<p className="mt-3 text-sm font-bold text-brand-ocean-deep">{ORDER_STATUS_DESCRIPTION[order.status]}</p>

			{order.depositAccount && <DepositGuide order={order} account={order.depositAccount} />}

			<DetailCard title="주문 상품" titleId="order-detail-items-title">
				<ul>
					{order.items.map((item) => (
						<li
							className="flex justify-between gap-4 border-b border-[#e4e9eb] py-3 last:border-b-0"
							key={item.honggeId}
						>
							<span className="min-w-0 break-all text-black">
								{item.honggeName}
								<span className="ml-1 text-[#606b70]">
									{formatPrice(item.unitPrice)} × {item.quantity}개
								</span>
							</span>
							<strong className="shrink-0 text-black">{formatPrice(item.subtotal)}</strong>
						</li>
					))}
				</ul>
				<dl className="border-t border-border-strong py-2">
					<div className="flex justify-between py-1 text-[#49545a]">
						<dt>배송비</dt>
						<dd>무료</dd>
					</div>
					<div className="flex justify-between py-1 font-black text-black">
						<dt>결제 금액</dt>
						<dd>{formatPrice(order.totalAmount)}</dd>
					</div>
				</dl>
			</DetailCard>

			<DetailCard title="배송 정보" titleId="order-detail-shipping-title">
				<dl>
					<OrderInfoRow label="받는 분">{order.shipping.recipientName}</OrderInfoRow>
					<OrderInfoRow label="휴대폰">{order.shipping.recipientPhone}</OrderInfoRow>
					<OrderInfoRow label="주소">
						[{order.shipping.zonecode}] {order.shipping.address} {order.shipping.detailAddress ?? ''}
					</OrderInfoRow>
					{order.shipping.deliveryMemo && <OrderInfoRow label="요청사항">{order.shipping.deliveryMemo}</OrderInfoRow>}
					{order.trackingNumber && (
						<OrderInfoRow label="송장번호">
							{order.courier} {order.trackingNumber}
						</OrderInfoRow>
					)}
				</dl>
			</DetailCard>

			<DetailCard title="결제·처리 내역" titleId="order-detail-history-title">
				<dl>
					<OrderInfoRow label="결제수단">무통장입금 (입금자명: {order.depositorName})</OrderInfoRow>
					{getTimeline(order).map((step) => (
						<OrderInfoRow key={step.label} label={step.label}>
							{formatOrderDateTime(step.at)}
						</OrderInfoRow>
					))}
					{order.cancelReason && (
						<OrderInfoRow label="취소 사유">{CANCEL_REASON_LABEL[order.cancelReason]}</OrderInfoRow>
					)}
					{order.refundAccount && (
						<OrderInfoRow label="환불 계좌">
							{order.refundAccount.bankName} {order.refundAccount.maskedAccountNumber} (
							{order.refundAccount.accountHolder})
						</OrderInfoRow>
					)}
				</dl>
			</DetailCard>

			<CancelSection order={order} />
		</section>
	)
}

export default OrderDetailPage
