import type { FormEvent } from 'react'
import { useState } from 'react'

import type { RefundAccountRequest } from '@/features/order/types'

// 서버 검증과 같은 규칙
const ACCOUNT_NUMBER_PATTERN = /^[0-9-]{6,30}$/
const MAX_BANK_NAME_LENGTH = 30
const MAX_HOLDER_LENGTH = 50
const BANKS = [
	'국민',
	'신한',
	'우리',
	'하나',
	'농협',
	'기업',
	'수협',
	'SC제일',
	'카카오뱅크',
	'토스뱅크',
	'케이뱅크',
	'우체국',
]

const inputClassName =
	'h-10 w-full border border-[#9da9ad] bg-white px-3 text-sm shadow-[inset_1px_1px_0_#e4e9eb] outline-none focus:border-brand-ocean focus:shadow-[inset_0_0_0_1px_var(--brand-sky)] disabled:bg-[#f1f3f4]'
const labelClassName = 'text-xs font-bold text-[#49545a]'

interface RefundAccountFormProps {
	defaultHolder: string
	isSubmitting: boolean
	onSubmit: (account: RefundAccountRequest) => void
	onCancel: () => void
}

function RefundAccountForm({ defaultHolder, isSubmitting, onSubmit, onCancel }: RefundAccountFormProps) {
	const [bankName, setBankName] = useState('')
	const [accountNumber, setAccountNumber] = useState('')
	const [accountHolder, setAccountHolder] = useState(defaultHolder)
	const [errorMessage, setErrorMessage] = useState('')

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (isSubmitting) return

		const normalizedNumber = accountNumber.replace(/\s/g, '')
		if (!bankName.trim()) return setErrorMessage('은행을 입력해 주세요.')
		if (!ACCOUNT_NUMBER_PATTERN.test(normalizedNumber)) return setErrorMessage('계좌번호는 숫자와 - 만 입력해 주세요.')
		if (!accountHolder.trim()) return setErrorMessage('예금주를 입력해 주세요.')

		setErrorMessage('')
		onSubmit({ bankName: bankName.trim(), accountNumber: normalizedNumber, accountHolder: accountHolder.trim() })
	}

	return (
		<form className="mt-4 border border-border-strong bg-[#f8f8f6] p-4" noValidate onSubmit={handleSubmit}>
			<p className="text-sm font-bold text-black">환불받을 계좌를 입력해 주세요</p>
			<p className="mt-1 text-xs text-[#606b70]">
				입금이 확인된 주문이라 판매자가 이 계좌로 직접 환불해 드립니다. 계좌번호는 암호화해 보관합니다.
			</p>

			<div className="mt-3 grid grid-cols-2 gap-3 max-[520px]:grid-cols-1">
				<div className="flex flex-col gap-1">
					<label className={labelClassName} htmlFor="refund-bank-name">
						은행
					</label>
					<input
						className={inputClassName}
						id="refund-bank-name"
						type="text"
						list="refund-bank-list"
						maxLength={MAX_BANK_NAME_LENGTH}
						value={bankName}
						disabled={isSubmitting}
						onChange={(event) => setBankName(event.target.value)}
					/>
					<datalist id="refund-bank-list">
						{BANKS.map((bank) => (
							<option key={bank} value={bank} />
						))}
					</datalist>
				</div>
				<div className="flex flex-col gap-1">
					<label className={labelClassName} htmlFor="refund-account-holder">
						예금주
					</label>
					<input
						className={inputClassName}
						id="refund-account-holder"
						type="text"
						maxLength={MAX_HOLDER_LENGTH}
						value={accountHolder}
						disabled={isSubmitting}
						onChange={(event) => setAccountHolder(event.target.value)}
					/>
				</div>
			</div>
			<div className="mt-3 flex flex-col gap-1">
				<label className={labelClassName} htmlFor="refund-account-number">
					계좌번호
				</label>
				<input
					className={inputClassName}
					id="refund-account-number"
					type="text"
					inputMode="numeric"
					// 민감 정보라 브라우저 자동완성에 저장되지 않게 한다
					autoComplete="off"
					placeholder="숫자와 - 만 입력"
					maxLength={30}
					value={accountNumber}
					disabled={isSubmitting}
					onChange={(event) => setAccountNumber(event.target.value)}
				/>
			</div>

			{errorMessage && (
				<p className="mt-3 text-xs font-bold text-brand-crab" role="alert">
					{errorMessage}
				</p>
			)}

			<div className="mt-4 flex justify-end gap-2">
				<button
					className="border border-[#9da9ad] bg-white px-4 py-2 text-sm font-bold text-[#49545a]"
					type="button"
					disabled={isSubmitting}
					onClick={onCancel}
				>
					닫기
				</button>
				<button
					className="border-2 border-brand-crab bg-brand-crab px-4 py-2 text-sm font-bold text-white hover:bg-brand-crab-dark disabled:border-[#b8c2c6] disabled:bg-[#b8c2c6]"
					type="submit"
					disabled={isSubmitting}
				>
					{isSubmitting ? '취소하는 중...' : '주문 취소하기'}
				</button>
			</div>
		</form>
	)
}

export default RefundAccountForm
