import { isAxiosError } from 'axios'
import type { FormEvent, ReactNode } from 'react'
import { useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'

import { useHongge } from '@/features/hongge/hooks/useHongge'
import type { Hongge } from '@/features/hongge/types'
import { useCreateOrder } from '@/features/order/hooks/useCreateOrder'
import { formatPrice, parseDefaultShippingAddress, parseOrderQuery } from '@/features/order/utils'
import { useMyProfile } from '@/features/user/hooks/useMyProfile'
import type { UserProfile } from '@/features/user/types'
import { useDaumPostcode } from '@/shared/hooks/useDaumPostcode'

// 서버 검증과 같은 규칙. 화면에서 먼저 알려 주고, 최종 판단은 서버가 한다
const PHONE_NUMBER_PATTERN = /^[0-9\-+() ]{8,20}$/
const ZONECODE_PATTERN = /^[0-9]{5}$/
const MAX_NAME_LENGTH = 50
const MAX_ADDRESS_LENGTH = 255
const MAX_MEMO_LENGTH = 200

const inputClassName =
	'h-10 w-full border border-[#9da9ad] bg-white px-3 text-sm shadow-[inset_1px_1px_0_#e4e9eb] outline-none focus:border-brand-ocean focus:shadow-[inset_0_0_0_1px_var(--brand-sky)] disabled:bg-[#f1f3f4]'
const readOnlyInputClassName =
	'h-10 w-full border border-[#9da9ad] bg-[#f1f3f4] px-3 text-sm text-[#49545a] shadow-[inset_1px_1px_0_#e4e9eb] outline-none'
const labelClassName = 'text-xs font-bold text-[#49545a]'

interface CheckoutFormState {
	recipientName: string
	recipientPhone: string
	zonecode: string
	address: string
	detailAddress: string
	deliveryMemo: string
	depositorName: string
	agreed: boolean
}

// 회색 머리말과 흰 본문으로 나뉜 카드를 결제 화면 여러 곳에서 쓴다
function CheckoutCard({ title, titleId, children }: { title: ReactNode; titleId: string; children: ReactNode }) {
	return (
		<section className="border border-border-strong bg-white" aria-labelledby={titleId}>
			<h2
				className="border-b border-border-strong bg-[#f8f8f6] px-5 py-3 text-base font-black tracking-[-0.5px] text-black max-[520px]:px-4"
				id={titleId}
			>
				{title}
			</h2>
			<div className="px-5 py-4 text-sm text-[#49545a] max-[520px]:px-4">{children}</div>
		</section>
	)
}

function CheckoutMessage({ children }: { children: ReactNode }) {
	return <div className="py-16 text-center text-sm font-bold text-[#606b70]">{children}</div>
}

function getOrderErrorMessage(error: unknown) {
	if (isAxiosError(error)) {
		switch (error.response?.status) {
			case 400:
				return '입력한 주문 정보를 다시 확인해 주세요.'
			case 404:
				return '판매가 종료된 상품입니다.'
			case 409:
				return '재고가 부족합니다. 수량을 줄이거나 잠시 후 다시 시도해 주세요.'
		}
	}
	return '주문을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.'
}

function createInitialForm(profile: UserProfile): CheckoutFormState {
	const { zonecode, address } = parseDefaultShippingAddress(profile.defaultShippingAddress)
	return {
		recipientName: profile.name,
		recipientPhone: profile.phoneNumber ?? '',
		zonecode,
		address,
		detailAddress: '',
		deliveryMemo: '',
		depositorName: profile.name,
		agreed: false,
	}
}

function validate(form: CheckoutFormState) {
	if (!form.recipientName.trim()) return '받는 분 이름을 입력해 주세요.'
	if (!PHONE_NUMBER_PATTERN.test(form.recipientPhone.trim())) return '받는 분 휴대폰 번호를 확인해 주세요.'
	if (!ZONECODE_PATTERN.test(form.zonecode) || !form.address.trim()) return '우편번호 검색으로 배송지를 선택해 주세요.'
	if (!form.depositorName.trim()) return '입금자명을 입력해 주세요.'
	if (!form.agreed) return '주문 내용 확인 및 동의에 체크해 주세요.'
	return ''
}

interface CheckoutFormProps {
	profile: UserProfile
	hongge: Hongge
	quantity: number
}

function CheckoutForm({ profile, hongge, quantity }: CheckoutFormProps) {
	const navigate = useNavigate()
	const createOrder = useCreateOrder()
	const { openPostcode, isLoading: isPostcodeLoading, errorMessage: postcodeErrorMessage } = useDaumPostcode()
	const detailAddressRef = useRef<HTMLInputElement>(null)
	const [form, setForm] = useState(() => createInitialForm(profile))
	const [errorMessage, setErrorMessage] = useState('')

	// 화면 표시용 금액. 실제 결제 금액은 서버가 DB 가격으로 다시 계산한다
	const totalAmount = hongge.price * quantity
	const isSubmitting = createOrder.isPending

	const onChange = <K extends keyof CheckoutFormState>(key: K, value: CheckoutFormState[K]) => {
		setForm((prev) => ({ ...prev, [key]: value }))
		setErrorMessage('')
	}

	const handleAddressSearch = () => {
		openPostcode((data) => {
			const address =
				data.userSelectedType === 'R' ? data.roadAddress || data.jibunAddress : data.jibunAddress || data.roadAddress
			setForm((prev) => ({ ...prev, zonecode: data.zonecode, address, detailAddress: '' }))
			setErrorMessage('')
			requestAnimationFrame(() => detailAddressRef.current?.focus())
		})
	}

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		// 버튼을 여러 번 눌러 같은 주문이 중복으로 들어가지 않게 한다
		if (isSubmitting) return

		const validationMessage = validate(form)
		if (validationMessage) {
			setErrorMessage(validationMessage)
			return
		}

		createOrder.mutate(
			{
				items: [{ honggeId: hongge.id, quantity }],
				shipping: {
					recipientName: form.recipientName.trim(),
					recipientPhone: form.recipientPhone.trim(),
					zonecode: form.zonecode,
					address: form.address.trim(),
					detailAddress: form.detailAddress.trim() || undefined,
					deliveryMemo: form.deliveryMemo.trim() || undefined,
				},
				depositorName: form.depositorName.trim(),
			},
			{
				// 뒤로 가기로 주문서에 돌아와 같은 주문을 또 넣지 않도록 기록을 바꿔치기한다
				onSuccess: (order) => navigate(`/orders/${encodeURIComponent(order.orderNumber)}/complete`, { replace: true }),
				onError: (error) => setErrorMessage(getOrderErrorMessage(error)),
			},
		)
	}

	return (
		<form className="mt-6 flex items-start gap-6 max-[860px]:flex-col" noValidate onSubmit={handleSubmit}>
			<div className="flex min-w-0 flex-1 flex-col gap-4 max-[860px]:w-full">
				<CheckoutCard title="주문 상품" titleId="checkout-products-title">
					<div className="flex items-center justify-between gap-4">
						<div className="min-w-0">
							<p className="break-all text-base font-bold text-black">{hongge.name}</p>
							<p className="mt-1">
								{formatPrice(hongge.price)} × {quantity}개
							</p>
						</div>
						<strong className="shrink-0 text-base text-black">{formatPrice(totalAmount)}</strong>
					</div>
				</CheckoutCard>

				<CheckoutCard title="배송지" titleId="checkout-shipping-title">
					<p className="text-xs text-[#606b70]">
						회원 정보의 기본 배송지를 불러왔습니다. 이번 주문에서만 바꿀 수 있습니다.
					</p>

					<div className="mt-3 grid grid-cols-2 gap-3 max-[520px]:grid-cols-1">
						<div className="flex flex-col gap-1">
							<label className={labelClassName} htmlFor="checkout-recipient-name">
								받는 분
							</label>
							<input
								className={inputClassName}
								id="checkout-recipient-name"
								type="text"
								autoComplete="shipping name"
								maxLength={MAX_NAME_LENGTH}
								value={form.recipientName}
								disabled={isSubmitting}
								onChange={(event) => onChange('recipientName', event.target.value)}
							/>
						</div>
						<div className="flex flex-col gap-1">
							<label className={labelClassName} htmlFor="checkout-recipient-phone">
								휴대폰 번호
							</label>
							<input
								className={inputClassName}
								id="checkout-recipient-phone"
								type="tel"
								inputMode="tel"
								autoComplete="shipping tel"
								placeholder="010-1234-5678"
								maxLength={20}
								value={form.recipientPhone}
								disabled={isSubmitting}
								onChange={(event) => onChange('recipientPhone', event.target.value)}
							/>
						</div>
					</div>

					<div className="mt-3">
						<p className={labelClassName}>주소</p>
						<div className="mt-1 flex gap-2">
							<label className="sr-only" htmlFor="checkout-zonecode">
								우편번호
							</label>
							<input
								className={`${readOnlyInputClassName} min-w-0 flex-1`}
								id="checkout-zonecode"
								type="text"
								autoComplete="shipping postal-code"
								placeholder="우편번호"
								value={form.zonecode}
								readOnly
							/>
							<button
								className="shrink-0 border border-brand-ocean bg-brand-ocean px-4 text-xs font-bold text-white hover:bg-brand-ocean-deep disabled:border-[#b8c2c6] disabled:bg-[#b8c2c6]"
								type="button"
								disabled={isSubmitting || isPostcodeLoading}
								onClick={handleAddressSearch}
							>
								{isPostcodeLoading ? '불러오는 중...' : '우편번호 검색'}
							</button>
						</div>
						<label className="sr-only" htmlFor="checkout-address">
							기본 주소
						</label>
						<input
							className={`${readOnlyInputClassName} mt-2`}
							id="checkout-address"
							type="text"
							autoComplete="shipping address-line1"
							placeholder="우편번호 검색으로 주소를 선택해 주세요"
							value={form.address}
							readOnly
						/>
						<label className="sr-only" htmlFor="checkout-detail-address">
							상세주소
						</label>
						<input
							className={`${inputClassName} mt-2`}
							id="checkout-detail-address"
							ref={detailAddressRef}
							type="text"
							autoComplete="shipping address-line2"
							placeholder="상세주소 (선택)"
							maxLength={MAX_ADDRESS_LENGTH}
							value={form.detailAddress}
							disabled={isSubmitting}
							onChange={(event) => onChange('detailAddress', event.target.value)}
						/>
						{postcodeErrorMessage && (
							<p className="mt-2 text-xs font-bold text-brand-crab" role="alert">
								{postcodeErrorMessage}
							</p>
						)}
					</div>

					<div className="mt-3 flex flex-col gap-1">
						<label className={labelClassName} htmlFor="checkout-delivery-memo">
							배송 요청사항 (선택)
						</label>
						<input
							className={inputClassName}
							id="checkout-delivery-memo"
							type="text"
							placeholder="예: 부재 시 문 앞에 놓아 주세요"
							maxLength={MAX_MEMO_LENGTH}
							value={form.deliveryMemo}
							disabled={isSubmitting}
							onChange={(event) => onChange('deliveryMemo', event.target.value)}
						/>
					</div>
				</CheckoutCard>

				<CheckoutCard title="결제수단" titleId="checkout-payment-title">
					<fieldset className="flex flex-col gap-4">
						<legend className="sr-only">결제수단 선택</legend>
						<label className="flex items-start gap-3">
							<input className="mt-0.5 size-5 accent-[#49545a]" type="radio" name="payment" defaultChecked />
							<span>
								<span className="font-bold text-black">무통장입금</span>
								<span className="mt-1 block">
									주문 완료 화면에서 입금 계좌를 안내해 드립니다. 주문 후 3일 안에 입금하지 않으면 주문이 자동으로
									취소됩니다.
								</span>
							</span>
						</label>
						<label className="flex items-center gap-3 text-[#9aa2a9]">
							<input className="size-5" type="radio" name="payment" disabled />
							<span className="font-bold">신용/체크카드 (준비 중)</span>
						</label>
					</fieldset>

					<div className="mt-4 flex flex-col gap-1">
						<label className={labelClassName} htmlFor="checkout-depositor-name">
							입금자명
						</label>
						<input
							className={inputClassName}
							id="checkout-depositor-name"
							type="text"
							maxLength={MAX_NAME_LENGTH}
							value={form.depositorName}
							disabled={isSubmitting}
							onChange={(event) => onChange('depositorName', event.target.value)}
						/>
						<p className="text-xs text-[#606b70]">통장에 찍히는 이름과 같아야 입금을 빠르게 확인할 수 있습니다.</p>
					</div>
				</CheckoutCard>
			</div>

			<aside
				className="sticky top-4 w-[300px] shrink-0 border border-border-strong bg-white p-5 max-[860px]:static max-[860px]:w-full"
				aria-labelledby="checkout-summary-title"
			>
				<h2 className="text-lg font-black tracking-[-0.5px] text-black" id="checkout-summary-title">
					최종 결제 금액
				</h2>
				<dl className="mt-3 text-sm text-[#49545a]">
					<div className="flex justify-between py-2">
						<dt>총 상품 가격</dt>
						<dd>{formatPrice(totalAmount)}</dd>
					</div>
					<div className="flex justify-between bg-[#f8f8f6] px-3 py-2.5">
						<dt>배송비</dt>
						<dd className="font-bold text-black">무료배송</dd>
					</div>
				</dl>
				<div className="mt-4 flex items-baseline justify-between border-t border-border-strong pt-4">
					<span className="text-sm font-black text-black">총 결제 금액</span>
					<span className="text-2xl font-black text-black">
						{totalAmount.toLocaleString()}
						<span className="ml-0.5 text-base">원</span>
					</span>
				</div>

				<label className="mt-4 flex items-start gap-2 border-y border-border-strong py-4 text-xs leading-5 text-[#49545a]">
					<input
						className="mt-0.5 size-4 shrink-0 accent-brand-crab"
						type="checkbox"
						checked={form.agreed}
						disabled={isSubmitting}
						onChange={(event) => onChange('agreed', event.target.checked)}
					/>
					<span>
						<span className="font-bold text-black">(필수)</span> 주문 상품, 배송지, 결제 금액을 확인했으며 주문 처리를
						위한 개인정보 수집·이용에 동의합니다.
					</span>
				</label>

				{errorMessage && (
					<p className="mt-4 text-sm font-bold text-brand-crab" role="alert">
						{errorMessage}
					</p>
				)}

				<button
					className="mt-4 w-full border-2 border-brand-crab bg-brand-crab py-3.5 text-base font-bold text-white hover:bg-brand-crab-dark disabled:border-[#b8c2c6] disabled:bg-[#b8c2c6]"
					type="submit"
					disabled={isSubmitting}
				>
					{isSubmitting ? '주문하는 중...' : `${formatPrice(totalAmount)} 주문하기`}
				</button>
			</aside>
		</form>
	)
}

function CheckoutPage() {
	const [searchParams] = useSearchParams()
	const orderQuery = parseOrderQuery(searchParams)
	const { data: profile, isError: isProfileError } = useMyProfile()
	const { data: hongge, isError: isHonggeError } = useHongge(orderQuery?.honggeId ?? Number.NaN)

	const renderContent = () => {
		if (!orderQuery) {
			return (
				<CheckoutMessage>
					<p>주문할 상품 정보가 올바르지 않습니다.</p>
					<Link className="mt-4 inline-block text-brand-ocean underline" to="/products">
						상품 보러 가기
					</Link>
				</CheckoutMessage>
			)
		}
		if (isProfileError || isHonggeError) {
			return (
				<CheckoutMessage>
					<p role="alert">주문 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
				</CheckoutMessage>
			)
		}
		if (!profile || !hongge) {
			return (
				<CheckoutMessage>
					<p role="status">주문 정보를 불러오고 있습니다.</p>
				</CheckoutMessage>
			)
		}
		if (hongge.quantity < orderQuery.quantity) {
			return (
				<CheckoutMessage>
					<p role="alert">{hongge.quantity <= 0 ? '품절된 상품입니다.' : '선택한 수량만큼 재고가 없습니다.'}</p>
					<Link className="mt-4 inline-block text-brand-ocean underline" to={`/products/${hongge.id}`}>
						상품으로 돌아가기
					</Link>
				</CheckoutMessage>
			)
		}
		// 처음 불러온 회원 정보로 한 번만 채운다. 이후 프로필을 다시 받아와도 입력 중인 내용을 덮어쓰지 않는다
		return (
			<CheckoutForm
				key={`${hongge.id}-${orderQuery.quantity}`}
				profile={profile}
				hongge={hongge}
				quantity={orderQuery.quantity}
			/>
		)
	}

	return (
		<section className="p-6 max-[700px]:p-4" aria-labelledby="checkout-title">
			<h1 className="text-2xl font-black tracking-[-1px] text-black" id="checkout-title">
				구매·결제
			</h1>
			{renderContent()}
		</section>
	)
}

export default CheckoutPage
