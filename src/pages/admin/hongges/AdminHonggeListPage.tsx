import { isAxiosError } from 'axios'
import { useState, type FormEvent } from 'react'

import { useAdjustHonggeStock, useUpdateHongge } from '@/features/hongge/hooks/useAdminHonggeMutations'
import { useHongges } from '@/features/hongge/hooks/useHongges'
import type { Hongge } from '@/features/hongge/types'

// 서버 검증과 같은 범위. 화면에서 먼저 알려 주고, 최종 판단은 서버가 한다
const MAX_NAME_LENGTH = 100
const MAX_DESCRIPTION_LENGTH = 255
const MAX_PRICE = 100_000_000
const MAX_STOCK_CHANGE = 10_000

const inputClassName =
	'h-10 w-full border border-[#9da9ad] bg-white px-3 text-sm outline-none focus:border-brand-ocean disabled:bg-[#f1f3f4]'
const labelClassName = 'text-xs font-bold text-[#49545a]'

function getErrorMessage(error: unknown, conflictMessage: string) {
	if (isAxiosError(error)) {
		switch (error.response?.status) {
			case 400:
				return '입력 내용을 다시 확인해 주세요.'
			case 403:
				return '관리자 권한이 없습니다.'
			case 404:
				return '상품을 찾을 수 없습니다.'
			case 409:
				return conflictMessage
		}
	}
	return '처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

function InfoForm({ hongge }: { hongge: Hongge }) {
	const updateHongge = useUpdateHongge()
	const [name, setName] = useState(hongge.name)
	const [price, setPrice] = useState(String(hongge.price))
	const [description, setDescription] = useState(hongge.description ?? '')
	const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)
	const isSubmitting = updateHongge.isPending

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (isSubmitting) return

		const nextPrice = Number(price)
		if (!name.trim()) return setMessage({ type: 'error', text: '상품명을 입력해 주세요.' })
		if (!Number.isInteger(nextPrice) || nextPrice < 1 || nextPrice > MAX_PRICE) {
			return setMessage({ type: 'error', text: '가격은 1원 이상 1억 원 이하의 정수로 입력해 주세요.' })
		}
		// 가격은 바로 고객 화면에 반영되므로 바꾸기 전에 한 번 더 확인한다
		if (
			nextPrice !== hongge.price &&
			!window.confirm(
				`가격을 ${hongge.price.toLocaleString()}원에서 ${nextPrice.toLocaleString()}원으로 바꾸시겠습니까?\n이미 들어온 주문의 금액은 바뀌지 않습니다.`,
			)
		) {
			return
		}

		setMessage(null)
		updateHongge.mutate(
			{ id: hongge.id, payload: { name: name.trim(), price: nextPrice, description: description.trim() || undefined } },
			{
				onSuccess: () => setMessage({ type: 'success', text: '저장했습니다.' }),
				onError: (error) => setMessage({ type: 'error', text: getErrorMessage(error, '저장하지 못했습니다.') }),
			},
		)
	}

	return (
		<form className="flex flex-col gap-3" noValidate onSubmit={handleSubmit}>
			<div className="grid grid-cols-[1fr_180px] gap-3 max-[520px]:grid-cols-1">
				<div className="flex flex-col gap-1">
					<label className={labelClassName} htmlFor={`hongge-name-${hongge.id}`}>
						상품명
					</label>
					<input
						className={inputClassName}
						id={`hongge-name-${hongge.id}`}
						type="text"
						maxLength={MAX_NAME_LENGTH}
						value={name}
						disabled={isSubmitting}
						onChange={(event) => setName(event.target.value)}
					/>
				</div>
				<div className="flex flex-col gap-1">
					<label className={labelClassName} htmlFor={`hongge-price-${hongge.id}`}>
						가격 (원)
					</label>
					<input
						className={inputClassName}
						id={`hongge-price-${hongge.id}`}
						type="number"
						inputMode="numeric"
						min={1}
						max={MAX_PRICE}
						step={1}
						value={price}
						disabled={isSubmitting}
						onChange={(event) => setPrice(event.target.value)}
					/>
				</div>
			</div>
			<div className="flex flex-col gap-1">
				<label className={labelClassName} htmlFor={`hongge-description-${hongge.id}`}>
					설명
				</label>
				<input
					className={inputClassName}
					id={`hongge-description-${hongge.id}`}
					type="text"
					maxLength={MAX_DESCRIPTION_LENGTH}
					value={description}
					disabled={isSubmitting}
					onChange={(event) => setDescription(event.target.value)}
				/>
			</div>
			<div className="flex items-center justify-end gap-3">
				{message && (
					<p
						className={`text-xs font-bold ${message.type === 'error' ? 'text-brand-crab' : 'text-brand-ocean-deep'}`}
						role={message.type === 'error' ? 'alert' : 'status'}
					>
						{message.text}
					</p>
				)}
				<button
					className="border-2 border-brand-ocean-deep bg-brand-ocean-deep px-4 py-2 text-sm font-bold text-white disabled:border-[#b8c2c6] disabled:bg-[#b8c2c6]"
					type="submit"
					disabled={isSubmitting}
				>
					{isSubmitting ? '저장 중...' : '정보 저장'}
				</button>
			</div>
		</form>
	)
}

function StockForm({ hongge }: { hongge: Hongge }) {
	const adjustStock = useAdjustHonggeStock()
	const [amount, setAmount] = useState('')
	const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)
	const isSubmitting = adjustStock.isPending

	const submit = (direction: 1 | -1) => {
		if (isSubmitting) return

		const value = Number(amount)
		if (!Number.isInteger(value) || value < 1 || value > MAX_STOCK_CHANGE) {
			return setMessage({ type: 'error', text: '수량은 1 이상 10,000 이하의 정수로 입력해 주세요.' })
		}
		const label = direction === 1 ? '입고' : '차감'
		if (!window.confirm(`재고를 ${value.toLocaleString()}개 ${label}하시겠습니까?`)) return

		setMessage(null)
		adjustStock.mutate(
			{ id: hongge.id, payload: { change: direction * value } },
			{
				onSuccess: (updated) => {
					setAmount('')
					setMessage({ type: 'success', text: `${label}했습니다. 현재 재고 ${updated.quantity.toLocaleString()}개` })
				},
				onError: (error) =>
					setMessage({ type: 'error', text: getErrorMessage(error, '현재 재고보다 많이 차감할 수 없습니다.') }),
			},
		)
	}

	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-end gap-2 max-[520px]:flex-wrap">
				<div className="flex flex-1 flex-col gap-1">
					<label className={labelClassName} htmlFor={`hongge-stock-${hongge.id}`}>
						재고 조정 수량
					</label>
					<input
						className={inputClassName}
						id={`hongge-stock-${hongge.id}`}
						type="number"
						inputMode="numeric"
						min={1}
						max={MAX_STOCK_CHANGE}
						step={1}
						placeholder="예: 10"
						value={amount}
						disabled={isSubmitting}
						onChange={(event) => setAmount(event.target.value)}
					/>
				</div>
				<button
					className="h-10 border-2 border-brand-ocean bg-brand-ocean px-4 text-sm font-bold text-white disabled:border-[#b8c2c6] disabled:bg-[#b8c2c6]"
					type="button"
					disabled={isSubmitting}
					onClick={() => submit(1)}
				>
					입고 (+)
				</button>
				<button
					className="h-10 border border-[#9da9ad] bg-white px-4 text-sm font-bold text-[#49545a] hover:border-brand-crab hover:text-brand-crab disabled:opacity-50"
					type="button"
					disabled={isSubmitting}
					onClick={() => submit(-1)}
				>
					차감 (−)
				</button>
			</div>
			<p className="text-xs text-[#606b70]">
				재고는 덮어쓰지 않고 늘리거나 줄입니다. 주문 입금 확인과 동시에 처리돼도 수량이 어긋나지 않습니다.
			</p>
			{message && (
				<p
					className={`text-xs font-bold ${message.type === 'error' ? 'text-brand-crab' : 'text-brand-ocean-deep'}`}
					role={message.type === 'error' ? 'alert' : 'status'}
				>
					{message.text}
				</p>
			)}
		</div>
	)
}

function AdminHonggeListPage() {
	const { data: hongges, isPending, isError } = useHongges()

	const renderContent = () => {
		if (isError) {
			return (
				<p className="py-10 text-center text-sm text-brand-crab" role="alert">
					상품을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
				</p>
			)
		}
		if (isPending) {
			return (
				<p className="py-10 text-center text-sm text-[#606b70]" role="status">
					상품을 불러오고 있습니다.
				</p>
			)
		}
		if (hongges.length === 0) {
			return <p className="py-10 text-center text-sm text-[#606b70]">등록된 상품이 없습니다.</p>
		}
		return (
			<ul className="mt-6 flex flex-col gap-4">
				{hongges.map((hongge) => (
					<li className="border border-border-strong bg-white" key={hongge.id}>
						<div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-strong bg-[#f8f8f6] px-5 py-3 max-[520px]:px-4">
							<h2 className="text-base font-black text-black">
								#{hongge.id} {hongge.name}
							</h2>
							<p className="text-sm text-[#49545a]">
								현재 재고{' '}
								<strong className={hongge.quantity <= 0 ? 'text-brand-crab' : 'text-black'}>
									{hongge.quantity.toLocaleString()}개
								</strong>
								{hongge.quantity <= 0 && ' (품절)'}
							</p>
						</div>
						<div className="grid grid-cols-2 gap-6 px-5 py-4 max-[860px]:grid-cols-1 max-[520px]:px-4">
							<InfoForm hongge={hongge} />
							<StockForm hongge={hongge} />
						</div>
					</li>
				))}
			</ul>
		)
	}

	return (
		<section className="p-6 max-[700px]:p-4" aria-labelledby="admin-hongges-title">
			<h1 className="text-2xl font-black tracking-[-1px] text-black" id="admin-hongges-title">
				상품 관리
			</h1>
			<p className="mt-1 text-sm text-[#606b70]">가격을 바꿔도 이미 들어온 주문의 금액은 바뀌지 않습니다.</p>
			{renderContent()}
		</section>
	)
}

export default AdminHonggeListPage
