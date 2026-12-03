/* Route table. `access`:
   - public : anyone (guest, User, Admin)
   - user   : signed-in account (User or Admin may read own data)
   - admin  : role === 'Admin' only (User gets 403, guest is sent to /login)
   UI guards are a convenience; the backend must enforce the same rules. */
import HomePage from '../pages/user/HomePage'
import ExplorePage from '../pages/user/ExplorePage'
import MapPage from '../pages/user/MapPage'
import PropertyDetailsPage from '../pages/user/PropertyDetailsPage'
import ValuationPage from '../pages/user/ValuationPage'
import ValuationResultPage from '../pages/user/ValuationResultPage'
import VisualSearchPage from '../pages/user/VisualSearchPage'
import AssistantPage from '../pages/user/AssistantPage'
import ComparePage from '../pages/user/ComparePage'
import CurrencyPage from '../pages/user/CurrencyPage'
import { DashboardPage, FavoritesPage, ValuationHistoryPage, ConversationsPage, SettingsPage } from '../pages/user/AccountPages'
import { LoginPage, RegisterPage, ForgotPasswordPage } from '../pages/auth/AuthPages'
import { AccessDeniedPage, NotFoundPage, SessionExpiredPage } from '../pages/system/SystemPages'
import { AdminOverview, AdminUsers, AdminUserDetail, AdminPermissions, AdminProfile } from '../pages/admin/AdminCore'
import { AdminProperties, AdminRecordReview, AdminDataSources, AdminPipeline, AdminCurrency, AdminModels, AdminMonitoring, AdminActivity } from '../pages/admin/AdminData'

const U = (path, Component, titleKey, access = 'public') => ({ path, Component, titleKey, access, layout: 'user' })
const A = (path, Component, titleKey, crumbs) => ({ path, Component, titleKey, access: 'admin', layout: 'admin', crumbs })

export const ROUTES = [
  U('/', HomePage, 'nav.home'),
  U('/properties', ExplorePage, 'nav.explore'),
  U('/properties/map', MapPage, 'nav.map'),
  U('/properties/:id', PropertyDetailsPage, ['تفاصيل العقار', 'Property details']),
  U('/valuation', ValuationPage, 'nav.valuation'),
  U('/valuation/result', ValuationResultPage, ['نتيجة التقييم', 'Valuation result']),
  U('/visual-search', VisualSearchPage, 'nav.visual'),
  U('/assistant', AssistantPage, 'nav.assistant'),
  U('/compare', ComparePage, 'nav.compare'),
  U('/currency', CurrencyPage, 'nav.currency'),
  U('/dashboard', DashboardPage, 'nav.dashboard', 'user'),
  U('/dashboard/favorites', FavoritesPage, 'nav.favorites', 'user'),
  U('/dashboard/valuations', ValuationHistoryPage, 'nav.valuations', 'user'),
  U('/dashboard/conversations', ConversationsPage, 'nav.conversations', 'user'),
  U('/dashboard/settings', SettingsPage, 'nav.settings', 'user'),
  { path: '/login', Component: LoginPage, layout: 'auth', access: 'guestOnly' },
  { path: '/register', Component: RegisterPage, layout: 'auth', access: 'guestOnly' },
  { path: '/forgot-password', Component: ForgotPasswordPage, layout: 'auth', access: 'public' },
  { path: '/session-expired', Component: SessionExpiredPage, layout: 'bare', access: 'public' },
  U('/403', AccessDeniedPage, ['لا تملك صلاحية', 'Access denied']),
  A('/admin', AdminOverview, 'admin.overview'),
  A('/admin/users', AdminUsers, 'admin.users'),
  A('/admin/users/:id', AdminUserDetail, ['تفاصيل مستخدم', 'User details'], [{ key: 'admin.users', to: '/admin/users' }]),
  A('/admin/permissions', AdminPermissions, 'admin.permissions'),
  A('/admin/properties', AdminProperties, 'admin.properties'),
  A('/admin/properties/:id', AdminRecordReview, ['مراجعة سجل', 'Record review'], [{ key: 'admin.properties', to: '/admin/properties' }]),
  A('/admin/data-sources', AdminDataSources, 'admin.sources'),
  A('/admin/pipeline', AdminPipeline, 'admin.pipeline'),
  A('/admin/currency', AdminCurrency, 'admin.currency'),
  A('/admin/ai-models', AdminModels, 'admin.models'),
  A('/admin/monitoring', AdminMonitoring, 'admin.monitoring'),
  A('/admin/activity', AdminActivity, 'admin.activity'),
  A('/admin/profile', AdminProfile, 'admin.profile'),
]

export const NOT_FOUND = { Component: NotFoundPage, layout: 'user', titleKey: ['الصفحة غير موجودة', 'Not found'], access: 'public' }
