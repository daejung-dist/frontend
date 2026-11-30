import type { ReactNode } from 'react'

function OrderInfoRow({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="flex gap-4 border-b border-[#e4e9eb] py-3 last:border-b-0 max-[520px]:flex-col max-[520px]:gap-1">
			<dt className="w-24 shrink-0 text-[#606b70]">{label}</dt>
			<dd className="min-w-0 break-all font-bold text-black">{children}</dd>
		</div>
	)
}

export default OrderInfoRow
