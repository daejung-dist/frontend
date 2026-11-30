import { isAxiosError } from 'axios'
import { CircleCheck, Copy } from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'

import { ORDER_STATUS_LABEL } from '@/features/order/constants'
import { useMyOrder } from '@/features/order/hooks/useMyOrder'
import type { DepositAccount, OrderDetail } from '@/features/order/types'
import { formatOrderDateTime, formatPrice } from '@/features/order/utils'

const primaryButtonClassName =
	'inline-flex justify-center border-2 border-brand-crab bg-brand-crab px-5 py-3 text-sm font-bold text-white hover:bg-brand-crab-dark'
const secondaryButtonClassName =
	'inline-flex justify-center border-2 border-brand-ocean-deep bg-white px-5 py-3 text-sm font-bold text-brand-ocean-deep'

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="flex gap-4 border-b border-[#e4e9eb] py-3 last:border-b-0 max-[520px]:flex-col max-[520px]:gap-1">
			<dt className="w-24 shrink-0 text-[#606b70]">{label}</dt>
			<dd className="min-w-0 break-all font-bold text-black">{children}</dd>
		</div>
	)
}

function AccountNumber({ account }: { account: DepositAccount }) {
	const [copyMessage, setCopyMessage] = useState('')

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(account.accountNumber)
			setCopyMessage('계좌번호를 복사했습니다.')
		} catch {
			// 보안 설정이나 브라우저 권한 때문에 복사가 막힐 수 있다
			setCopyMessage('복사하지 못했습니다. 직접 입력해 주세요.')
		}
	}

	return (
		<span className="flex flex-wrap items-center gap-2">
			<span>
				{account.bankName} {account.accountNumber}
			</span>
			<button
				className="inline-flex items-center gap-1 border border-[#9da9ad] bg-white px-2 py-1 text-xs font-bold text-[#49545a]"
				type="button"
				onClick={() => void copy()}
			>
				<Copy aria-hidden="true" size={12} />
				복사
			</button>
			<span className="w-full text-xs font-normal text-[#606b70]" aria-live="polite">
				{copyMessage}
			</span>
		</span>
	)
}

function DepositGuide({ order, account }: { order: OrderDetail; account: DepositAccount }) {
	return (
		<section className="mt-6 border border-border-strong bg-white" aria-labelledby="deposit-guide-title">
			<h2
				className="border-b border-border-strong bg-[#f8f8f6] px-5 py-3 text-base font-black text-black max-[520px]:px-4"
				id="deposit-guide-title"
			>
				입금 안내
			</h2>
			<dl className="px-5 py-2 text-sm max-[520px]:px-4">
				<InfoRow label="입금 계좌">
					<AccountNumber account={account} />
				</InfoRow>
				<InfoRow label="예금주">{account.accountHolder}</InfoRow>
				<InfoRow label="입금 금액">
					<span className="text-lg text-brand-crab">{formatPrice(order.totalAmount)}</span>
				</InfoRow>
				<InfoRow label="입금자명">{order.depositorName}</InfoRow>
				<InfoRow label="입금 기한">{formatOrderDateTime(order.depositDeadline)} 까지</InfoRow>
			</dl>
			<ul className="list-disc border-t border-border-strong px-9 py-4 text-xs leading-5 text-[#606b70] max-[520px]:px-8">
				<li>입금자명과 금액이 주문 내용과 다르면 입금 확인이 늦어질 수 있습니다.</li>
				<li>입금 기한까지 입금되지 않으면 주문이 자동으로 취소됩니다.</li>
				<li>입금이 확인되면 상품 준비를 시작합니다.</li>
			</ul>
		</section>
	)
}

function OrderCompletePage() {
	const { orderNumber = '' } = useParams()
	const { data: order, error, isError } = useMyOrder(orderNumber)

	if (isError) {
		const notFound = isAxiosError(error) && error.response?.status === 404
		return (
			<section className="px-4 py-16 text-center">
				<p className="text-sm font-bold text-[#606b70]" role="alert">
					{notFound ? '주문을 찾을 수 없습니다.' : '주문 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'}
				</p>
				<Link className={`${secondaryButtonClassName} mt-6`} to="/mypage/orders">
					주문 내역 보기
				</Link>
			</section>
		)
	}

	if (!order) {
		return (
			<section className="px-4 py-16 text-center">
				<p className="text-sm font-bold text-[#606b70]" role="status">
					주문 정보를 불러오고 있습니다.
				</p>
			</section>
		)
	}

	const isPendingDeposit = order.status === 'PENDING_DEPOSIT' && order.depositAccount

	return (
		<section
			className="mx-auto max-w-[720px] px-6 py-12 max-[700px]:px-4 max-[700px]:py-8"
			aria-labelledby="order-complete-title"
		>
			<div className="text-center">
				<CircleCheck aria-hidden="true" className="mx-auto text-brand-crab" size={48} />
				<h1 className="mt-3 text-2xl font-black tracking-[-1px] text-black" id="order-complete-title">
					{isPendingDeposit ? '주문이 접수되었습니다' : '주문 정보'}
				</h1>
				<p className="mt-2 text-sm text-[#606b70]">
					주문번호 <strong className="text-black">{order.orderNumber}</strong>
				</p>
				{!isPendingDeposit && (
					<p className="mt-2 text-sm font-bold text-brand-ocean-deep">현재 상태: {ORDER_STATUS_LABEL[order.status]}</p>
				)}
			</div>

			{isPendingDeposit && order.depositAccount && <DepositGuide order={order} account={order.depositAccount} />}

			<section className="mt-6 border border-border-strong bg-white" aria-labelledby="order-summary-title">
				<h2
					className="border-b border-border-strong bg-[#f8f8f6] px-5 py-3 text-base font-black text-black max-[520px]:px-4"
					id="order-summary-title"
				>
					주문 내용
				</h2>
				<dl className="px-5 py-2 text-sm max-[520px]:px-4">
					<InfoRow label="상품">
						<ul>
							{order.items.map((item) => (
								<li key={item.honggeId}>
									{item.honggeName} × {item.quantity}개
								</li>
							))}
						</ul>
					</InfoRow>
					<InfoRow label="받는 분">
						{order.shipping.recipientName} ({order.shipping.recipientPhone})
					</InfoRow>
					<InfoRow label="배송지">
						[{order.shipping.zonecode}] {order.shipping.address} {order.shipping.detailAddress ?? ''}
					</InfoRow>
					<InfoRow label="결제 금액">{formatPrice(order.totalAmount)} (배송비 무료)</InfoRow>
				</dl>
			</section>

			<div className="mt-8 grid grid-cols-2 gap-2 max-[520px]:grid-cols-1">
				<Link className={secondaryButtonClassName} to="/mypage/orders">
					주문 내역 보기
				</Link>
				<Link className={primaryButtonClassName} to="/products">
					쇼핑 계속하기
				</Link>
			</div>
		</section>
	)
}

export default OrderCompletePage
