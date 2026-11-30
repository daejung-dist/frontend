import { isAxiosError } from 'axios'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import {
	cancelOrderByAdmin,
	confirmDeposit,
	deliverOrder,
	shipOrder,
	startPreparing,
} from '@/features/order/api/adminOrder'
import OrderInfoRow from '@/features/order/components/OrderInfoRow'
import OrderStatusBadge from '@/features/order/components/OrderStatusBadge'
import ShipOrderForm from '@/features/order/components/ShipOrderForm'
import { CANCEL_REASON_LABEL } from '@/features/order/constants'
import { useAdminOrder } from '@/features/order/hooks/useAdminOrder'
import { useAdminOrderAction } from '@/features/order/hooks/useAdminOrderAction'
import type { AdminOrderDetail } from '@/features/order/types'
import { formatOrderDateTime, formatPrice } from '@/features/order/utils'

const primaryButtonClassName =
	'border-2 border-brand-ocean-deep bg-brand-ocean-deep px-4 py-2 text-sm font-bold text-white disabled:border-[#b8c2c6] disabled:bg-[#b8c2c6]'
const dangerButtonClassName =
	'border border-[#9da9ad] bg-white px-4 py-2 text-sm font-bold text-[#49545a] hover:border-brand-crab hover:text-brand-crab disabled:opacity-50'

function DetailCard({ title, titleId, children }: { title: string; titleId: string; children: ReactNode }) {
	return (
		<section className="border border-border-strong bg-white" aria-labelledby={titleId}>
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

function getActionErrorMessage(error: unknown) {
	if (isAxiosError(error)) {
		switch (error.response?.status) {
			case 400:
				return '입력 내용을 다시 확인해 주세요.'
			case 403:
				return '관리자 권한이 없습니다.'
			case 404:
				return '주문 또는 상품을 찾을 수 없습니다.'
			case 409:
				return '재고가 부족하거나 그 사이 주문 상태가 바뀌었습니다. 최신 상태를 확인해 주세요.'
		}
	}
	return '처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

function ActionPanel({ detail, onRefetch }: { detail: AdminOrderDetail; onRefetch: () => void }) {
	const { order } = detail
	const action = useAdminOrderAction()
	const [isShipFormOpen, setIsShipFormOpen] = useState(false)
	const [errorMessage, setErrorMessage] = useState('')
	const isSubmitting = action.isPending
	const orderNumber = order.orderNumber

	// 돈과 재고가 걸린 처리라 누르기 전에 무엇이 일어나는지 다시 보여 준다
	const run = (confirmMessage: string | null, request: () => Promise<AdminOrderDetail>) => {
		if (isSubmitting) return
		if (confirmMessage && !window.confirm(confirmMessage)) return
		setErrorMessage('')
		action.mutate(request, {
			onSuccess: () => setIsShipFormOpen(false),
			onError: (error) => {
				setErrorMessage(getActionErrorMessage(error))
				onRefetch()
			},
		})
	}

	const cancelButton = (
		<button
			className={dangerButtonClassName}
			type="button"
			disabled={isSubmitting}
			onClick={() =>
				run(
					order.status === 'PENDING_DEPOSIT'
						? '이 주문을 취소하시겠습니까?'
						: '이 주문을 취소하시겠습니까? 차감한 재고는 되돌아가며, 환불은 고객에게 연락해 직접 처리해야 합니다.',
					() => cancelOrderByAdmin(orderNumber),
				)
			}
		>
			주문 취소
		</button>
	)

	const buttons = (() => {
		switch (order.status) {
			case 'PENDING_DEPOSIT':
				return (
					<>
						{cancelButton}
						<button
							className={primaryButtonClassName}
							type="button"
							disabled={isSubmitting}
							onClick={() =>
								run(
									`입금자명 "${order.depositorName}", 금액 ${formatPrice(order.totalAmount)} 입금을 통장에서 확인했습니까?\n확인하면 재고가 차감됩니다.`,
									() => confirmDeposit(orderNumber),
								)
							}
						>
							입금 확인
						</button>
					</>
				)
			case 'PAID':
				return (
					<>
						{cancelButton}
						<button
							className={primaryButtonClassName}
							type="button"
							disabled={isSubmitting}
							onClick={() => run(null, () => startPreparing(orderNumber))}
						>
							상품 준비 시작
						</button>
					</>
				)
			case 'PREPARING':
				return (
					<>
						{cancelButton}
						{!isShipFormOpen && (
							<button
								className={primaryButtonClassName}
								type="button"
								disabled={isSubmitting}
								onClick={() => setIsShipFormOpen(true)}
							>
								배송 시작
							</button>
						)}
					</>
				)
			case 'SHIPPING':
				return (
					<button
						className={primaryButtonClassName}
						type="button"
						disabled={isSubmitting}
						onClick={() => run('배송 완료로 바꾸시겠습니까?', () => deliverOrder(orderNumber))}
					>
						배송 완료
					</button>
				)
			default:
				return null
		}
	})()

	if (!buttons) return null

	return (
		<div className="border border-border-strong bg-white p-4">
			<div className="flex flex-wrap justify-end gap-2">{buttons}</div>
			{isShipFormOpen && (
				<ShipOrderForm
					isSubmitting={isSubmitting}
					onSubmit={(request) => run(null, () => shipOrder(orderNumber, request))}
					onCancel={() => setIsShipFormOpen(false)}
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

function RefundNotice({ detail }: { detail: AdminOrderDetail }) {
	const { order, refundAccount } = detail
	if (order.status !== 'CANCELED' || !order.paidAt) return null

	return (
		<div className="border-2 border-brand-crab bg-[#fdf0ef] p-4 text-sm">
			<p className="font-black text-brand-crab">환불 이체가 필요한 주문입니다 ({formatPrice(order.totalAmount)})</p>
			{refundAccount ? (
				<p className="mt-2 break-all text-black">
					{refundAccount.bankName} <strong>{refundAccount.accountNumber}</strong> (예금주 {refundAccount.accountHolder})
				</p>
			) : (
				<p className="mt-2 text-[#49545a]">
					판매자가 취소한 주문이라 환불 계좌가 없습니다. 주문자에게 연락해 계좌를 받아 주세요.
				</p>
			)}
		</div>
	)
}

function AdminOrderDetailPage() {
	const { orderNumber = '' } = useParams()
	const { data: detail, error, isError, refetch } = useAdminOrder(orderNumber)

	const backLink = (
		<Link
			className="inline-flex items-center gap-1 text-sm font-bold text-[#49545a] hover:underline"
			to="/admin/orders"
		>
			<ChevronLeft aria-hidden="true" size={16} />
			주문 목록
		</Link>
	)

	if (isError) {
		const notFound = isAxiosError(error) && error.response?.status === 404
		return (
			<section className="p-6 max-[700px]:p-4">
				{backLink}
				<p className="mt-6 py-10 text-center text-sm text-[#606b70]" role="alert">
					{notFound ? '주문을 찾을 수 없습니다.' : '주문 정보를 불러오지 못했습니다.'}
				</p>
			</section>
		)
	}

	if (!detail) {
		return (
			<section className="p-6 max-[700px]:p-4">
				{backLink}
				<p className="mt-6 text-sm text-[#606b70]" role="status">
					주문 정보를 불러오고 있습니다.
				</p>
			</section>
		)
	}

	const { order, orderer } = detail
	const timeline = [
		{ label: '주문', at: order.orderedAt },
		{ label: '입금 기한', at: order.status === 'PENDING_DEPOSIT' ? order.depositDeadline : null },
		{ label: '입금 확인', at: order.paidAt },
		{ label: '배송 시작', at: order.shippedAt },
		{ label: '배송 완료', at: order.deliveredAt },
		{ label: '주문 취소', at: order.canceledAt },
	].filter((step): step is { label: string; at: string } => step.at !== null)

	return (
		<section className="p-6 max-[700px]:p-4" aria-labelledby="admin-order-detail-title">
			{backLink}
			<div className="mt-3 flex flex-wrap items-center gap-3">
				<h1 className="text-2xl font-black tracking-[-1px] text-black" id="admin-order-detail-title">
					{order.orderNumber}
				</h1>
				<OrderStatusBadge status={order.status} />
			</div>

			<div className="mt-4 flex flex-col gap-4">
				<ActionPanel detail={detail} onRefetch={() => void refetch()} />
				<RefundNotice detail={detail} />

				<DetailCard title="결제" titleId="admin-order-payment-title">
					<dl>
						<OrderInfoRow label="결제 금액">{formatPrice(order.totalAmount)}</OrderInfoRow>
						<OrderInfoRow label="입금자명">{order.depositorName}</OrderInfoRow>
						{order.cancelReason && (
							<OrderInfoRow label="취소 사유">{CANCEL_REASON_LABEL[order.cancelReason]}</OrderInfoRow>
						)}
						{timeline.map((step) => (
							<OrderInfoRow key={step.label} label={step.label}>
								{formatOrderDateTime(step.at)}
							</OrderInfoRow>
						))}
					</dl>
				</DetailCard>

				<DetailCard title="주문 상품" titleId="admin-order-items-title">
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
				</DetailCard>

				<DetailCard title="주문자" titleId="admin-order-orderer-title">
					{orderer ? (
						<dl>
							<OrderInfoRow label="이름">{orderer.name}</OrderInfoRow>
							<OrderInfoRow label="연락처">
								<a className="text-brand-ocean-deep underline" href={`tel:${orderer.phoneNumber}`}>
									{orderer.phoneNumber}
								</a>
							</OrderInfoRow>
							<OrderInfoRow label="이메일">{orderer.email}</OrderInfoRow>
						</dl>
					) : (
						<p className="py-3 text-[#606b70]">탈퇴한 회원입니다.</p>
					)}
				</DetailCard>

				<DetailCard title="배송" titleId="admin-order-shipping-title">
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
			</div>
		</section>
	)
}

export default AdminOrderDetailPage
