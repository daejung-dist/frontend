import { createBrowserRouter, Navigate } from 'react-router'

import MainLayout from '@/app/layouts/MainLayout'
import AdminRoute from '@/features/auth/components/AdminRoute'
import ProtectedRoute from '@/features/auth/components/ProtectedRoute'
import AdminHonggeListPage from '@/pages/admin/hongges/AdminHonggeListPage'
import AdminOrderDetailPage from '@/pages/admin/orders/AdminOrderDetailPage'
import AdminOrderListPage from '@/pages/admin/orders/AdminOrderListPage'
import AboutPage from '@/pages/about/AboutPage'
import CartPage from '@/pages/cart/CartPage'
import CheckoutPage from '@/pages/checkout/CheckoutPage'
import HomePage from '@/pages/home/HomePage'
import LoginPage from '@/pages/login/LoginPage'
import AddressPage from '@/pages/mypage/addresses/AddressPage'
import MyPageLayout from '@/pages/mypage/MyPageLayout'
import OrderDetailPage from '@/pages/mypage/orders/OrderDetailPage'
import OrderListPage from '@/pages/mypage/orders/OrderListPage'
import OrderCompletePage from '@/pages/order-complete/OrderCompletePage'
import ProfilePage from '@/pages/mypage/profile/ProfilePage'
import WithdrawPage from '@/pages/mypage/withdraw/WithdrawPage'
import ProductListPage from '@/pages/product-list/ProductListPage'
import ProductDetailPage from '@/pages/product-detail/ProductDetailPage'
import SignupPage from '@/pages/signup/SignupPage'
import SupportDetailPage from '@/pages/support/detail/SupportDetailPage'
import SupportEditPage from '@/pages/support/edit/SupportEditPage'
import SupportPage from '@/pages/support/SupportPage'
import SupportWritePage from '@/pages/support/write/SupportWritePage'
import NotFoundPage from '@/pages/NotFoundPage'

const router = createBrowserRouter([
	{
		element: <MainLayout />,
		children: [
			{
				path: '/',
				element: <HomePage />,
			},
			{
				path: '/about',
				element: <AboutPage />,
			},
			{
				path: '/products',
				element: <ProductListPage />,
			},
			{
				path: '/products/:id',
				element: <ProductDetailPage />,
			},
			{
				path: '/support',
				element: <SupportPage />,
			},
			{
				path: '/support/:id',
				element: <SupportDetailPage />,
			},
			{
				path: '/login',
				element: <LoginPage />,
			},
			{
				path: '/signup',
				element: <SignupPage />,
			},
			{
				element: <AdminRoute />,
				children: [
					{
						path: '/admin/orders',
						element: <AdminOrderListPage />,
					},
					{
						path: '/admin/orders/:orderNumber',
						element: <AdminOrderDetailPage />,
					},
					{
						path: '/admin/hongges',
						element: <AdminHonggeListPage />,
					},
				],
			},
			{
				element: <ProtectedRoute />,
				children: [
					{
						path: '/mypage',
						element: <MyPageLayout />,
						children: [
							{
								index: true,
								element: <Navigate to="/mypage/orders" replace />,
							},
							{
								path: 'orders',
								element: <OrderListPage />,
							},
							{
								path: 'orders/:orderNumber',
								element: <OrderDetailPage />,
							},
							{
								path: 'profile',
								element: <ProfilePage />,
							},
							{
								path: 'addresses',
								element: <AddressPage />,
							},
							{
								path: 'withdraw',
								element: <WithdrawPage />,
							},
						],
					},
					{
						path: '/support/write',
						element: <SupportWritePage />,
					},
					{
						path: '/support/:id/edit',
						element: <SupportEditPage />,
					},
					{
						path: '/cart',
						element: <CartPage />,
					},
					{
						path: '/checkout',
						element: <CheckoutPage />,
					},
					{
						path: '/orders/:orderNumber/complete',
						element: <OrderCompletePage />,
					},
				],
			},
		],
	},
	{
		path: '*',
		element: <NotFoundPage />,
	},
])

export default router
