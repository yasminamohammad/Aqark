import { useState } from 'react'
import Icon from '../ui/Icon'
import { Link, useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'

export const ADMIN_NAV = [
  { to: '/admin', key: 'admin.overview', icon: 'chart', exact: true },
  { to: '/admin/users', key: 'admin.users', icon: 'users' },
  { to: '/admin/permissions', key: 'admin.permissions', icon: 'shield' },
  { to: '/admin/properties', key: 'admin.properties', icon: 'database' },
  { to: '/admin/data-sources', key: 'admin.sources', icon: 'link' },
  { to: '/admin/pipeline', key: 'admin.pipeline', icon: 'pipeline' },
  { to: '/admin/currency', key: 'admin.currency', icon: 'currency' },
  { to: '/admin/ai-models', key: 'admin.models', icon: 'cpu' },
  { to: '/admin/monitoring', key: 'admin.monitoring', icon: 'activity' },
  { to: '/admin/activity', key: 'admin.activity', icon: 'file' },
  { to: '/admin/profile', key: 'admin.profile', icon: 'user' },
]

/* Admin shell — separate layout, navy sidebar, breadcrumbs. Rendered only
   after the route guard confirms role === 'Admin'. */
export default function AdminLayout({ title, crumbs = [], children }) {
  const { pathname, navigate } = useRouter()
  const { t, tr, lang, toggle } = useI18n()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <div className={'app-admin' + (menuOpen ? ' menu-open' : '')}>
      <aside className={'admin-sidebar' + (menuOpen ? ' open' : '')} aria-label={t('admin.title')}>
        <div className="admin-brand">
          <span className="brand-mark"><Icon name="shield" size={20} /></span>
          <span className="admin-brand-text"><strong>عقار AI</strong><span>{t('admin.title')}</span></span>
        </div>
        <nav className="stack-8" style={{ gap: 4 }}>
          {ADMIN_NAV.map((i) => {
            const active = i.exact ? pathname === i.to : pathname.startsWith(i.to)
            return (
              <Link key={i.to} to={i.to} className={'admin-nav-item' + (active ? ' active' : '')} aria-current={active ? 'page' : undefined} title={t(i.key)} onClick={() => setMenuOpen(false)}>
                <Icon name={i.icon} size={20} /><span className="nav-label">{t(i.key)}</span>
              </Link>
            )
          })}
        </nav>
        <button type="button" className="admin-logout" onClick={() => { logout(); navigate('/login') }}>
          <Icon name="logout" size={20} /><span className="nav-label">{t('nav.logout')}</span>
        </button>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="row row-nowrap" style={{ gap: 12 }}>
            <button type="button" className="icon-btn show-mobile" aria-label={tr('القائمة', 'Menu')} onClick={() => setMenuOpen((o) => !o)}><Icon name="menu" size={20} /></button>
            <div className="topbar-heading">
              <small>
                <Link to="/admin">{t('admin.title')}</Link>
                {crumbs.map((c) => <span key={c.label}> / {c.to ? <Link to={c.to}>{c.label}</Link> : c.label}</span>)}
              </small>
              <h1 className="topbar-title">{title}</h1>
            </div>
          </div>
          <div className="topbar-tools">
            <button type="button" className="lang-btn" onClick={toggle}><Icon name="globe" size={18} /><span className="lang-text">{lang === 'ar' ? 'EN' : 'العربية'}</span></button>
            <button type="button" className="icon-btn hide-mobile" aria-label={tr('الإشعارات', 'Notifications')}><Icon name="bell" size={18} /></button>
            <span className="role-pill"><Icon name="shield" size={14} />Admin</span>
            <span className="avatar gold" title={user?.name}>{user?.name?.charAt(0)}</span>
          </div>
        </header>
        <main className="content" id="main">{children}</main>
      </div>
    </div>
  )
}
