import './App.css'
import { useEffect } from 'react'
import { matchPath, Redirect, useRouter } from './router/Router'
import { ROUTES, NOT_FOUND } from './router/routes'
import { useI18n } from './i18n/I18nProvider'
import { useAuth } from './context/AuthContext'
import UserLayout from './components/layout/UserLayout'
import AdminLayout from './components/layout/AdminLayout'
import AuthLayout from './components/layout/AuthLayout'
import { AccessDeniedPage } from './pages/system/SystemPages'

function resolve(pathname) {
  // static segments win over params (/properties/map before /properties/:id)
  const sorted = [...ROUTES].sort((a, b) => (a.path.includes(':') ? 1 : 0) - (b.path.includes(':') ? 1 : 0))
  for (const r of sorted) {
    const params = matchPath(r.path, pathname)
    if (params) return { route: r, params }
  }
  return { route: NOT_FOUND, params: {} }
}

export default function App() {
  const { pathname, location } = useRouter()
  const { t, tr } = useI18n()
  const { user, isAuthenticated, expired } = useAuth()
  const { route, params } = resolve(pathname.replace(/\/+$/, '') || '/')
  const title = Array.isArray(route.titleKey) ? tr(route.titleKey[0], route.titleKey[1]) : route.titleKey ? t(route.titleKey) : ''

  useEffect(() => { document.title = title ? `${title} · ${t('brand')}` : `${t('brand')} — Aqaar AI` }, [title, t])

  // ---- Access control (UI level) ----
  if (expired && route.access !== 'public' && route.access !== 'guestOnly') return <Redirect to="/session-expired" />
  if (route.access === 'guestOnly' && isAuthenticated) return <Redirect to={user.role === 'Admin' ? '/admin' : '/'} />
  if ((route.access === 'user' || route.access === 'admin') && !isAuthenticated) return <Redirect to={`/login?next=${encodeURIComponent(location)}`} />
  if (route.access === 'admin' && user.role !== 'Admin') {
    // User trying an admin route: 403 inside the user layout, no admin data rendered
    return <UserLayout title={tr('لا تملك صلاحية', 'Access denied')}><AccessDeniedPage embedded /></UserLayout>
  }

  const page = <route.Component params={params} />
  if (route.layout === 'admin') {
    const crumbs = (route.crumbs || []).map((c) => ({ label: t(c.key), to: c.to })).concat(route.path === '/admin' ? [] : [{ label: title }])
    return <AdminLayout title={title} crumbs={crumbs}>{page}</AdminLayout>
  }
  if (route.layout === 'auth') return <AuthLayout>{page}</AuthLayout>
  if (route.layout === 'bare') return page
  return <UserLayout title={title}>{page}</UserLayout>
}
