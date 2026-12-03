import { useEffect, useRef, useState } from 'react'
import Icon from '../ui/Icon'
import Brand from './Brand'
import CurrencyRateIndicator from './CurrencyRateIndicator'
import { Link, useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { storage } from '../../services/storage'

export const USER_NAV = [
  { to: '/', key: 'nav.home', icon: 'home', exact: true },
  { to: '/properties', key: 'nav.explore', icon: 'explore', exact: true },
  { to: '/properties/map', key: 'nav.map', icon: 'map' },
  { to: '/valuation', key: 'nav.valuation', icon: 'calc' },
  { to: '/visual-search', key: 'nav.visual', icon: 'camera' },
  { to: '/assistant', key: 'nav.assistant', icon: 'chat' },
  { to: '/compare', key: 'nav.compare', icon: 'compare' },
  { to: '/currency', key: 'nav.currency', icon: 'currency' },
]
export const ACCOUNT_NAV = [
  { to: '/dashboard', key: 'nav.dashboard', icon: 'chart', exact: true },
  { to: '/dashboard/favorites', key: 'nav.favorites', icon: 'heart' },
  { to: '/dashboard/valuations', key: 'nav.valuations', icon: 'file' },
  { to: '/dashboard/conversations', key: 'nav.conversations', icon: 'chat' },
  { to: '/dashboard/settings', key: 'nav.settings', icon: 'settings' },
]

export const isActive = (pathname, item) => (item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(item.to + '/'))

function NavItem({ item, pathname }) {
  const { t } = useI18n()
  const active = isActive(pathname, item) || (item.to === '/properties' && /^\/properties\/(?!map)/.test(pathname))
  return (
    <Link to={item.to} className={'nav-item' + (active ? ' active' : '')} aria-current={active ? 'page' : undefined} title={t(item.key)}>
      <Icon name={item.icon} size={20} />
      <span className="nav-label">{t(item.key)}</span>
    </Link>
  )
}

function AccountMenu() {
  const { user, logout } = useAuth()
  const { t, tr } = useI18n()
  const { navigate } = useRouter()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  if (!user) return <Link to="/login" className="btn btn-primary btn-sm"><Icon name="user" size={16} />{t('nav.login')}</Link>
  return (
    <div className="menu" ref={ref}>
      <button type="button" className="row row-nowrap" style={{ gap: 8, background: 'none', border: 0, padding: 0 }} aria-expanded={open} aria-label={tr('قائمة الحساب', 'Account menu')} onClick={() => setOpen((o) => !o)}>
        <span className="avatar">{user.name.trim().charAt(0)}</span>
        <Icon name="chevronD" size={16} className="muted" />
      </button>
      {open && (
        <div className="menu-panel">
          <div style={{ padding: '8px 12px 10px' }}>
            <strong className="heading" style={{ display: 'block' }}>{user.name}</strong>
            <span className="t-caption muted">{user.email} · {user.role}</span>
          </div>
          <hr className="divider" />
          {ACCOUNT_NAV.map((i) => <Link key={i.to} to={i.to} onClick={() => setOpen(false)}><Icon name={i.icon} size={18} />{t(i.key)}</Link>)}
          <hr className="divider" />
          <button type="button" onClick={() => { logout(); setOpen(false); navigate('/') }}><Icon name="logout" size={18} />{t('nav.logout')}</button>
        </div>
      )}
    </div>
  )
}

export function TopBar({ title, children }) {
  const { lang, toggle, tr } = useI18n()
  return (
    <header className="topbar">
      <div className="row row-nowrap" style={{ gap: 12 }}>
        <span className="show-mobile"><Brand /></span>
        <h1 className="topbar-title hide-mobile">{title}</h1>
      </div>
      <div className="topbar-tools">
        {children}
        <button type="button" className="lang-btn" onClick={toggle} aria-label={tr('تبديل اللغة', 'Switch language')}>
          <Icon name="globe" size={18} /><span className="lang-text">{lang === 'ar' ? 'EN' : 'العربية'}</span>
        </button>
        <button type="button" className="icon-btn" aria-label={tr('الإشعارات', 'Notifications')}><Icon name="bell" size={18} /></button>
        <AccountMenu />
      </div>
    </header>
  )
}

export function BottomNav() {
  const { pathname } = useRouter()
  const { t } = useI18n()
  const items = [
    { to: '/', key: 'bn.home', icon: 'home', exact: true },
    { to: '/properties', key: 'bn.explore', icon: 'explore' },
    { to: '/valuation', key: 'bn.valuation', icon: 'calc' },
    { to: '/assistant', key: 'bn.assistant', icon: 'chat' },
    { to: '/dashboard', key: 'bn.account', icon: 'user' },
  ]
  return (
    <nav className="bottom-nav" aria-label={t('nav.account')}>
      {items.map((i) => {
        const active = isActive(pathname, i)
        return <Link key={i.to} to={i.to} className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined}><Icon name={i.icon} size={22} />{t(i.key)}</Link>
      })}
    </nav>
  )
}

/* User shell: sidebar (right in RTL / left in LTR, collapsible to icons) +
   thin top bar (rate, language, notifications, account). No admin links. */
export default function UserLayout({ title, children }) {
  const { pathname } = useRouter()
  const { t, tr } = useI18n()
  const { isAuthenticated } = useAuth()
  const [collapsed, setCollapsed] = useState(() => storage.get('sidebarCollapsed', false))
  useEffect(() => { storage.set('sidebarCollapsed', collapsed) }, [collapsed])
  return (
    <div className={'app-user' + (collapsed ? ' collapsed' : '')}>
      <aside className="sidebar" aria-label={tr('التنقل الرئيسي', 'Main navigation')}>
        <div className="sidebar-brand">
          <Brand />
          <button type="button" className="icon-btn collapse-btn" style={{ border: 0 }} onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? tr('توسيع القائمة', 'Expand menu') : tr('طي القائمة', 'Collapse menu')}>
            <Icon name="sidebar" size={20} />
          </button>
        </div>
        <nav className="stack-8" style={{ gap: 4 }}>
          {USER_NAV.map((i) => <NavItem key={i.to} item={i} pathname={pathname} />)}
          {isAuthenticated && <>
            <div className="nav-group">{t('nav.account')}</div>
            {ACCOUNT_NAV.map((i) => <NavItem key={i.to} item={i} pathname={pathname} />)}
          </>}
        </nav>
        <div className="sidebar-note"><strong>{t('disclaimerTitle')}</strong>{t('disclaimerBody')}</div>
      </aside>
      <div className="main">
        <TopBar title={title}><CurrencyRateIndicator /></TopBar>
        <main className="content" id="main">{children}</main>
      </div>
      <BottomNav />
    </div>
  )
}
