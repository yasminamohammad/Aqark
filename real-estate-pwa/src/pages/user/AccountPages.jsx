/* "حسابي" screens — every list reads ONLY the signed-in user's bucket
   (useUserData). There is no route parameter that selects another user. */
import { useState } from 'react'
import Icon from '../../components/ui/Icon'
import Button from '../../components/ui/Button'
import Badge, { DiffBadge } from '../../components/ui/Badge'
import { DataTable, KpiCard, PageHeader, SectionHead, Tabs } from '../../components/ui/Data'
import { EmptyState, Note, ConfirmDialog } from '../../components/ui/Feedback'
import { TextField, SelectField } from '../../components/ui/Form'
import PropertyCard from '../../components/property/PropertyCard'
import { Link, useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { useToast, useUserData } from '../../context/AppDataContext'
import { PROPERTIES, DISTRICTS, CITIES } from '../../data/demo'

export function DashboardPage() {
  const { tr, compact, date, lang, t } = useI18n()
  const { user } = useAuth()
  const d = useUserData()
  const favs = d.favorites.map((id) => PROPERTIES.find((p) => p.id === id)).filter(Boolean)
  const last = d.conversations[0]
  return (
    <div className="stack-24">
      <PageHeader title={`${tr('مرحباً', 'Welcome')} ${user.name.split(' ')[0]}`} subtitle={tr('ملخص نشاطك على المنصة — بياناتك أنت فقط', 'Your activity summary — your data only')} />
      <div className="grid grid-4">
        <KpiCard label={tr('العقارات المحفوظة', 'Saved properties')} value={d.favorites.length} icon="heart" demo={false} />
        <KpiCard label={tr('التقييمات السابقة', 'Past valuations')} value={d.valuations.length} icon="file" demo={false} meta={d.valuations[0] ? date(d.valuations[0].createdAt) : null} />
        <KpiCard label={tr('عمليات المقارنة', 'Compare list')} value={d.compare.length} icon="compare" demo={false} />
        <KpiCard label={tr('المحادثات', 'Conversations')} value={d.conversations.length} icon="chat" demo={false} />
      </div>
      <div className="split split-420">
        <section className="stack">
          <SectionHead title={tr('من مفضلتك', 'From your favorites')} action={<Button to="/dashboard/favorites" variant="tertiary" iconEnd="chevronR">{t('viewAll')}</Button>} />
          {favs.length ? <div className="grid grid-2">{favs.slice(0, 2).map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}</div>
            : <EmptyState icon="heart" title={tr('لا توجد عقارات محفوظة', 'No saved properties')} action={<Button to="/properties" variant="secondary">{t('nav.explore')}</Button>} />}
        </section>
        <div className="stack">
          <div className="card stack">
            <h2 className="card-title">{tr('آخر التقييمات', 'Recent valuations')}</h2>
            {d.valuations.slice(0, 3).map((v) => (
              <Link key={v.id} to={`/valuation/result?id=${v.id}`} className="row-between" style={{ padding: '6px 0', borderBottom: '1px solid var(--color-border-default)' }}>
                <span className="stack-8" style={{ gap: 0 }}>
                  <strong className="t-label heading">{DISTRICTS[v.input.district]?.[lang]} · {v.input.area} {t('sqm')}</strong>
                  <span className="t-caption muted t-num">{date(v.createdAt)} · FX {v.fx ? v.fx.value.toLocaleString('en-US') : '—'}</span>
                </span>
                <span className="t-num heading t-label">{compact(v.low)} – {compact(v.high)}</span>
              </Link>
            ))}
            {!d.valuations.length && <p className="t-small muted">{tr('لا توجد تقييمات بعد.', 'No valuations yet.')}</p>}
          </div>
          <div className="card stack-8">
            <h2 className="card-title">{tr('آخر محادثة', 'Last conversation')}</h2>
            {last ? <><p className="t-small">«{last.title[lang]}»</p><span className="t-caption muted t-num">{date(last.updatedAt, true)}</span>
              <div><Button to={last.propertyId ? `/assistant?property=${last.propertyId}` : '/assistant'} variant="secondary" icon="chat">{tr('متابعة المحادثة', 'Continue')}</Button></div></>
              : <p className="t-small muted">{tr('لا توجد محادثات.', 'No conversations.')}</p>}
          </div>
        </div>
      </div>
      <div className="card row-between">
        <span className="row"><span className="icon-box"><Icon name="bell" size={20} /></span><strong className="heading">{tr('تنبيهات البحث — ميزة إضافية مؤجلة في النسخة الأولى', 'Search alerts — deferred to a later release')}</strong></span>
        <Badge tone="neutral">{tr('مؤجل', 'Deferred')}</Badge>
      </div>
    </div>
  )
}

export function FavoritesPage() {
  const { tr, t } = useI18n()
  const d = useUserData()
  const [tab, setTab] = useState('all')
  const list = d.favorites.map((id) => PROPERTIES.find((p) => p.id === id)).filter(Boolean).filter((p) => tab === 'all' || p.listing === tab)
  return (
    <div className="stack-24">
      <PageHeader title={tr('العقارات المحفوظة', 'Saved properties')} subtitle={`${d.favorites.length} ${tr('عقارات · مرئية لك وحدك', 'properties · visible to you only')}`}
        actions={<Tabs value={tab} onChange={setTab} items={[{ value: 'all', label: tr('الكل', 'All') }, { value: 'sale', label: t('sale') }, { value: 'rent', label: t('rent') }]} />} />
      {list.length ? <div className="grid grid-4">{list.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}</div>
        : <EmptyState icon="heart" title={tr('لا توجد عقارات محفوظة', 'No saved properties')} description={tr('اضغط على رمز القلب في أي بطاقة عقار لحفظها هنا.', 'Tap the heart on any property card to save it here.')} action={<Button to="/properties" icon="explore">{t('nav.explore')}</Button>} />}
    </div>
  )
}

export function ValuationHistoryPage() {
  const { tr, compact, date, lang, t, num } = useI18n()
  const d = useUserData()
  const toast = useToast()
  const [del, setDel] = useState(null)
  return (
    <div className="stack-24">
      <PageHeader title={tr('سجل التقييمات', 'Valuation history')} subtitle={tr('كل تقييم محفوظ مع سعر الصرف المستخدم وقته', 'Each valuation is stored with the exchange rate used at the time')} actions={<Button to="/valuation" icon="plus">{tr('تقييم جديد', 'New valuation')}</Button>} />
      <DataTable rows={d.valuations} caption={tr('سجل التقييمات', 'Valuation history')}
        empty={<EmptyState icon="file" title={tr('لا توجد تقييمات محفوظة', 'No saved valuations')} action={<Button to="/valuation" variant="secondary">{tr('ابدأ التقييم', 'Start valuation')}</Button>} />}
        columns={[
          { key: 'district', label: tr('العقار', 'Property'), render: (v) => <span className="cell-strong">{DISTRICTS[v.input.district]?.[lang]} · {v.input.area} {t('sqm')}</span> },
          { key: 'range', label: tr('النطاق التقديري', 'Estimated range'), render: (v) => <span className="t-num">{compact(v.low)} – {compact(v.high)}</span> },
          { key: 'offered', label: tr('السعر المعروض', 'Listed price'), render: (v) => <span className="t-num">{v.offered ? compact(v.offered) : '—'}</span> },
          { key: 'diff', label: tr('الفرق', 'Gap'), render: (v) => <DiffBadge position={v.diff?.position} pct={v.diff?.pct} /> },
          { key: 'fx', label: tr('سعر الصرف وقتها', 'FX at the time'), render: (v) => <span className="t-num">{v.fx ? num(v.fx.value) : '—'}</span> },
          { key: 'date', label: tr('التاريخ', 'Date'), render: (v) => <span className="t-num">{date(v.createdAt)}</span> },
          { key: 'act', label: '', render: (v) => <span className="row row-nowrap" style={{ gap: 4 }}><Button size="sm" variant="tertiary" icon="eye" to={`/valuation/result?id=${v.id}`}>{tr('عرض', 'View')}</Button><button type="button" className="icon-btn" aria-label={tr('حذف', 'Delete')} onClick={() => setDel(v.id)}><Icon name="trash" size={16} /></button></span> },
        ]} />
      <ConfirmDialog open={!!del} title={tr('حذف هذا التقييم من سجلك؟', 'Delete this valuation from your history?')} confirmLabel={tr('حذف', 'Delete')}
        changes={[{ icon: 'trash', tone: 'bad', text: tr('لن يظهر في سجلك بعد الآن', 'It will no longer appear in your history') }]}
        onCancel={() => setDel(null)} onConfirm={() => { d.removeValuation(del); setDel(null); toast.success(tr('تم الحذف', 'Deleted')) }} />
    </div>
  )
}

export function ConversationsPage() {
  const { tr, date, lang } = useI18n()
  const d = useUserData()
  const toast = useToast()
  return (
    <div className="stack-24">
      <PageHeader title={tr('سجل المحادثات', 'Conversation history')} subtitle={tr('محادثاتك الخاصة — لا يطّلع عليها مدير النظام افتراضياً', 'Your private conversations — not visible to admins by default')} actions={<Button to="/assistant" icon="plus">{tr('محادثة جديدة', 'New conversation')}</Button>} />
      {d.conversations.length === 0 && <EmptyState icon="chat" title={tr('لا توجد محادثات', 'No conversations')} action={<Button to="/assistant" variant="secondary">{tr('ابدأ محادثة', 'Start a conversation')}</Button>} />}
      <div className="stack" style={{ gap: 12 }}>
        {d.conversations.map((c) => {
          const p = PROPERTIES.find((x) => x.id === c.propertyId)
          return (
            <div key={c.id} className="card card-tight row-between">
              <Link to={c.propertyId ? `/assistant?property=${c.propertyId}` : '/assistant'} className="row row-nowrap grow">
                <span className="icon-box"><Icon name="chat" size={20} /></span>
                <span className="stack-8 grow" style={{ gap: 0 }}>
                  <strong className="heading">{c.title[lang]}</strong>
                  <span className="t-caption muted">{tr('السياق', 'Context')}: {p ? p.title[lang] : '—'}</span>
                </span>
              </Link>
              <span className="row row-nowrap">
                <span className="t-caption muted t-num">{date(c.updatedAt, true)}</span>
                <button type="button" className="icon-btn" aria-label={tr('حذف المحادثة', 'Delete conversation')} onClick={() => { d.removeConversation(c.id); toast.success(tr('حُذفت المحادثة', 'Conversation deleted')) }}><Icon name="trash" size={16} /></button>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function SettingsPage() {
  const { tr, lang, setLang, t } = useI18n()
  const { user, updateProfile, logout } = useAuth()
  const { navigate } = useRouter()
  const toast = useToast()
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '' })
  const [pw, setPw] = useState({ current: '', next: '' })
  const [pwErr, setPwErr] = useState('')
  return (
    <div className="stack-24">
      <PageHeader title={tr('الملف الشخصي والإعدادات', 'Profile & settings')} subtitle={tr('تعديل بيانات حسابك وتفضيلاتك فقط', 'Edit your own account and preferences only')} />
      <div className="split split-320">
        <div className="stack-24">
          <form className="card stack" onSubmit={(e) => { e.preventDefault(); if (!form.name.trim()) return; updateProfile(form); toast.success(tr('تم حفظ التغييرات', 'Changes saved')) }}>
            <h2 className="card-title">{tr('بيانات الحساب', 'Account details')}</h2>
            <div className="form-grid">
              <TextField label={tr('الاسم الكامل', 'Full name')} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={!form.name.trim() ? tr('هذا الحقل مطلوب', 'Required') : ''} />
              <TextField label={tr('البريد الإلكتروني', 'Email')} value={user.email} disabled help={tr('يتغير عبر الدعم فقط', 'Changed via support only')} />
              <TextField label={tr('رقم الهاتف', 'Phone')} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+963 9xx xxx xxx" />
              <TextField label={tr('الدور', 'Role')} value={`${user.role} — ${tr('غير قابل للتعديل', 'not editable')}`} disabled />
            </div>
            <div><Button type="submit" icon="check">{tr('حفظ التغييرات', 'Save changes')}</Button></div>
          </form>
          <div className="card stack">
            <h2 className="card-title">{tr('التفضيلات', 'Preferences')}</h2>
            <div className="form-grid">
              <SelectField label={tr('اللغة', 'Language')} value={lang} onChange={(e) => setLang(e.target.value)} options={[{ value: 'ar', label: 'العربية' }, { value: 'en', label: 'English' }]} />
              <SelectField label={tr('المدينة الافتراضية', 'Default city')} defaultValue="damascus" options={CITIES.map((c) => ({ value: c.key, label: c[lang] }))} />
            </div>
          </div>
          <form className="card stack" onSubmit={(e) => { e.preventDefault(); if (pw.next.length < 8) { setPwErr(tr('8 أحرف على الأقل', 'At least 8 characters')); return } setPwErr(''); setPw({ current: '', next: '' }); toast.success(tr('تم تحديث كلمة المرور (تجريبي)', 'Password updated (demo)')) }}>
            <h2 className="card-title">{tr('كلمة المرور والجلسة', 'Password & session')}</h2>
            <div className="form-grid">
              <TextField type="password" autoComplete="current-password" label={tr('كلمة المرور الحالية', 'Current password')} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required />
              <TextField type="password" autoComplete="new-password" label={tr('كلمة المرور الجديدة', 'New password')} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} error={pwErr} help={tr('8 أحرف على الأقل', 'At least 8 characters')} required />
            </div>
            <div className="row"><Button type="submit" icon="key">{tr('تحديث كلمة المرور', 'Update password')}</Button><Button variant="secondary" icon="logout" onClick={() => { logout(); navigate('/login') }}>{t('nav.logout')}</Button></div>
          </form>
        </div>
        <aside className="stack">
          <div className="card stack" style={{ alignItems: 'center', textAlign: 'center' }}>
            <span className="avatar" style={{ width: 88, height: 88, fontSize: 32 }}>{user.name.charAt(0)}</span>
            <strong className="t-h4 heading">{user.name}</strong>
            <Badge tone="neutral">{user.role}</Badge>
          </div>
          <Note tone="warn">{tr('لا يمكن اختيار دور Admin أو رفع الصلاحيات من هنا. منح صلاحية المدير يتم بآلية إدارية آمنة خارج التسجيل العام.', 'Admin role cannot be chosen or self-granted here. Admin access is granted through a secure administrative process outside public sign-up.')}</Note>
        </aside>
      </div>
    </div>
  )
}
