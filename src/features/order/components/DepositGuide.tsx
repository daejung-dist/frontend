import { Copy } from 'lucide-react'
import { useState } from 'react'

import OrderInfoRow from '@/features/order/components/OrderInfoRow'
import type { DepositAccount, OrderDetail } from '@/features/order/types'
import { formatOrderDateTime, formatPrice } from '@/features/order/utils'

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

export default function DepositGuide({ order, account }: { order: OrderDetail; account: DepositAccount }) {
	return (
		<section className="mt-6 border border-border-strong bg-white" aria-labelledby="deposit-guide-title">
			<h2
				className="border-b border-border-strong bg-[#f8f8f6] px-5 py-3 text-base font-black text-black max-[520px]:px-4"
				id="deposit-guide-title"
			>
				입금 안내
			</h2>
			<dl className="px-5 py-2 text-sm max-[520px]:px-4">
				<OrderInfoRow label="입금 계좌">
					<AccountNumber account={account} />
				</OrderInfoRow>
				<OrderInfoRow label="예금주">{account.accountHolder}</OrderInfoRow>
				<OrderInfoRow label="입금 금액">
					<span className="text-lg text-brand-crab">{formatPrice(order.totalAmount)}</span>
				</OrderInfoRow>
				<OrderInfoRow label="입금자명">{order.depositorName}</OrderInfoRow>
				<OrderInfoRow label="입금 기한">{formatOrderDateTime(order.depositDeadline)} 까지</OrderInfoRow>
			</dl>
			<ul className="list-disc border-t border-border-strong px-9 py-4 text-xs leading-5 text-[#606b70] max-[520px]:px-8">
				<li>입금자명과 금액이 주문 내용과 다르면 입금 확인이 늦어질 수 있습니다.</li>
				<li>입금 기한까지 입금되지 않으면 주문이 자동으로 취소됩니다.</li>
				<li>입금이 확인되면 상품 준비를 시작합니다.</li>
			</ul>
		</section>
	)
}
