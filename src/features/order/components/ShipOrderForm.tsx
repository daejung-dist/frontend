import type { FormEvent } from 'react'
import { useState } from 'react'

import type { ShipOrderRequest } from '@/features/order/types'

// 서버 검증과 같은 규칙. 송장번호는 고객 화면에 그대로 보이므로 영문·숫자·하이픈만 받는다
const TRACKING_NUMBER_PATTERN = /^[0-9A-Za-z-]{5,50}$/
const MAX_COURIER_LENGTH = 30
const COURIERS = ['CJ대한통운', '우체국택배', '한진택배', '롯데택배', '로젠택배', '경동택배']

const inputClassName =
	'h-10 w-full border border-[#9da9ad] bg-white px-3 text-sm outline-none focus:border-brand-ocean disabled:bg-[#f1f3f4]'
const labelClassName = 'text-xs font-bold text-[#49545a]'

interface ShipOrderFormProps {
	isSubmitting: boolean
	onSubmit: (request: ShipOrderRequest) => void
	onCancel: () => void
}

function ShipOrderForm({ isSubmitting, onSubmit, onCancel }: ShipOrderFormProps) {
	const [courier, setCourier] = useState(COURIERS[0])
	const [trackingNumber, setTrackingNumber] = useState('')
	const [errorMessage, setErrorMessage] = useState('')

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (isSubmitting) return

		const normalized = trackingNumber.replace(/\s/g, '')
		if (!courier.trim()) return setErrorMessage('택배사를 입력해 주세요.')
		if (!TRACKING_NUMBER_PATTERN.test(normalized)) return setErrorMessage('송장번호는 영문·숫자·- 로 5~50자입니다.')

		setErrorMessage('')
		onSubmit({ courier: courier.trim(), trackingNumber: normalized })
	}

	return (
		<form className="mt-3 border border-border-strong bg-[#f8f8f6] p-4" noValidate onSubmit={handleSubmit}>
			<div className="grid grid-cols-2 gap-3 max-[520px]:grid-cols-1">
				<div className="flex flex-col gap-1">
					<label className={labelClassName} htmlFor="ship-courier">
						택배사
					</label>
					<input
						className={inputClassName}
						id="ship-courier"
						type="text"
						list="ship-courier-list"
						maxLength={MAX_COURIER_LENGTH}
						value={courier}
						disabled={isSubmitting}
						onChange={(event) => setCourier(event.target.value)}
					/>
					<datalist id="ship-courier-list">
						{COURIERS.map((item) => (
							<option key={item} value={item} />
						))}
					</datalist>
				</div>
				<div className="flex flex-col gap-1">
					<label className={labelClassName} htmlFor="ship-tracking-number">
						송장번호
					</label>
					<input
						className={inputClassName}
						id="ship-tracking-number"
						type="text"
						inputMode="numeric"
						autoComplete="off"
						maxLength={50}
						value={trackingNumber}
						disabled={isSubmitting}
						onChange={(event) => setTrackingNumber(event.target.value)}
					/>
				</div>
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
					className="border-2 border-brand-ocean-deep bg-brand-ocean-deep px-4 py-2 text-sm font-bold text-white disabled:border-[#b8c2c6] disabled:bg-[#b8c2c6]"
					type="submit"
					disabled={isSubmitting}
				>
					{isSubmitting ? '처리 중...' : '배송 시작'}
				</button>
			</div>
		</form>
	)
}

export default ShipOrderForm
