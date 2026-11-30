import { Navigate, Outlet, useLocation } from 'react-router'

import { useAuthStore } from '@/features/auth/stores/authStore'

// 화면 진입만 막는 장치다. 실제 권한 검사는 서버가 /api/v1/admin/** 요청마다 DB의 회원 역할로 한다
function AdminRoute() {
	const location = useLocation()
	const user = useAuthStore((state) => state.user)
	const isBootstrapping = useAuthStore((state) => state.isBootstrapping)

	if (isBootstrapping) {
		return (
			<section className="py-16 text-center">
				<p className="text-sm font-bold text-[#606b70]" role="status">
					로그인 상태를 확인하고 있습니다.
				</p>
			</section>
		)
	}

	if (!user) {
		return <Navigate to="/login" replace state={{ from: location }} />
	}

	if (user.role !== 'ADMIN') {
		return (
			<section className="py-16 text-center">
				<p className="text-sm font-bold text-[#606b70]" role="alert">
					접근 권한이 없습니다.
				</p>
			</section>
		)
	}

	return <Outlet />
}

export default AdminRoute
