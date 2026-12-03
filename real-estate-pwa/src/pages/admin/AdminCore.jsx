/* Admin: overview, users, user detail, roles & permissions, admin profile.
   All figures are demo. Sensitive actions use ConfirmDialog and give
   success/failure feedback. User conversation content is never shown here. */
import { useMemo, useState } from 'react'
import Icon from '../../components/ui/Icon'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { DataTable, KpiCard, KV, SearchInput } from '../../components/ui/Data'
import { ConfirmDialog, Note } from '../../components/ui/Feedback'
import { TextField } from '../../components/ui/Form'
import { LineChart } from '../../components/ui/Charts'
import { Link, useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { useFx, useToast } from '../../context/AppDataContext'
import { ADMIN_USERS, AI_MODELS, DAILY_PROCESSED, PERMISSION_LABELS, PERMISSION_MATRIX, PIPELINE_STAGES, SYSTEM_LOGS } from '../../data/demo'
import { storage } from '../../services/storage'
import { NotFoundPage } from '../system/SystemPages'

export function AdminOverview() {
  const { tr, num, date, lang, t } = useI18n()
  const { rate } = useFx()
  return (
    <div className="stack-24">
      <Note tone="warn">{tr('جميع الأرقام في لوحة الإدارة بيانات تجريبية (Demo) إلى أن تُربط بخدمات Backend فعلية.', 'All admin figures are demo data until connected to real backend services.')}</Note>
      <div className="grid grid-4">
        <KpiCard label={tr('حالة النظام', 'System status')} value={tr('يعمل', 'Operational')} meta={tr('خدمة واحدة متوقفة', '1 service down')} icon="activity" />
        <KpiCard label={tr('السجلات العقارية', 'Property records')} value={num(12480)} meta={tr('+320 هذا الأسبوع', '+320 this week')} icon="database" />
        <KpiCard label={tr('المستخدمون', 'Users')} value={num(1146)} meta={tr('38 جديد هذا الشهر', '38 new this month')} icon="users" />
        <KpiCard label={tr('آخر عملية جمع', 'Last collection')} value={date('2026-11-27T06:00:00', true).slice(0, 5)} meta={tr('نجحت · 412 سجلاً', 'Succeeded · 412 records')} icon="pipeline" />
      </div>
      <div className="grid grid-2">
        <LineChart title={tr('السجلات المعالجة يومياً', 'Records processed per day')} values={DAILY_PROCESSED.values} labels={DAILY_PROCESSED.labels} />
        <div className="card stack">
          <div className="row-between"><h2 className="card-title">{tr('حالة خطوط المعالجة', 'Pipeline status')}</h2><Button size="sm" variant="tertiary" to="/admin/pipeline" iconEnd="chevronR">{tr('التفاصيل', 'Details')}</Button></div>
          {PIPELINE_STAGES.map((s) => <div key={s.key} className="row-between"><span className="t-small">{s[lang]}</span><Badge tone={s.ok ? 'available' : 'uncertain'}>{s.ok ? tr('سليم', 'Healthy') : tr('تحذيرات', 'Warnings')}</Badge></div>)}
        </div>
      </div>
      <div className="grid grid-3">
        <div className="card stack-8">
          <h2 className="card-title">{tr('آخر تحديث لسعر الصرف', 'Last exchange-rate update')}</h2>
          {rate ? <><strong className="t-price heading t-num">1 USD = {num(rate.value)} {t('syp')}</strong><span className="t-caption muted t-num">{date(rate.updatedAt, true)} · {rate.source[lang]}</span></> : <span className="muted">{t('fxUnavailable')}</span>}
          <div><Button size="sm" variant="tertiary" to="/admin/currency" iconEnd="chevronR">{tr('إدارة أسعار الصرف', 'Manage rates')}</Button></div>
        </div>
        <div className="card stack-8">
          <h2 className="card-title">{tr('حالة نماذج الذكاء الاصطناعي', 'AI model status')}</h2>
          {AI_MODELS.map((m) => <div key={m.id} className="row-between"><span className="t-small">{m.name[lang]} {m.version}</span><Badge tone="available">{tr('يعمل', 'Running')}</Badge></div>)}
          <div><Button size="sm" variant="tertiary" to="/admin/ai-models" iconEnd="chevronR">{tr('عرض النماذج', 'View models')}</Button></div>
        </div>
        <div className="card stack-8">
          <h2 className="card-title">{tr('آخر الأخطاء', 'Recent errors')}</h2>
          {SYSTEM_LOGS.filter((l) => l.level === 'error').map((l) => <span key={l.id} className="row row-nowrap t-small" style={{ gap: 8, alignItems: 'flex-start' }}><Icon name="alert" size={16} className="danger" />{l.message}</span>)}
          <div><Button size="sm" variant="tertiary" to="/admin/monitoring" iconEnd="chevronR">{tr('مراقبة النظام', 'Monitoring')}</Button></div>
        </div>
      </div>
    </div>
  )
}

function useAdminUsers() {
  const [users, setUsers] = useState(() => storage.get('adminUsers', ADMIN_USERS))
  const save = (list) => { setUsers(list); storage.set('adminUsers', list) }
  return [users, save]
}

export function AdminUsers() {
  const { tr, date } = useI18n()
  const { user: me } = useAuth()
  const toast = useToast()
  const [users, setUsers] = useAdminUsers()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const [target, setTarget] = useState(null)
  const list = useMemo(() => users.filter((u) => (filter === 'all' || (filter === 'admin' ? u.role === 'Admin' : u.status === filter)) && (u.name + u.email).toLowerCase().includes(q.toLowerCase())), [users, q, filter])

  const confirm = () => {
    const next = target.status === 'active' ? 'disabled' : 'active'
    setUsers(users.map((u) => (u.id === target.id ? { ...u, status: next } : u)))
    toast.success(next === 'disabled' ? tr('تم تعطيل الحساب وتسجيل الإجراء.', 'Account disabled and action logged.') : tr('تم تفعيل الحساب.', 'Account enabled.'))
    setTarget(null)
  }
  return (
    <div className="stack-24">
      <div className="table-toolbar">
        <div className="row">
          <SearchInput value={q} onChange={setQ} placeholder={tr('ابحث بالاسم أو البريد…', 'Search by name or email…')} />
          <div className="chips">{[['all', tr('الكل', 'All')], ['active', tr('نشط', 'Active')], ['disabled', tr('معطّل', 'Disabled')], ['admin', 'Admin']].map(([k, l]) => <button key={k} type="button" className={'chip' + (filter === k ? ' active' : '')} onClick={() => setFilter(k)}>{l}</button>)}</div>
        </div>
        <Button variant="secondary" icon="file" demoDisabled title={tr('غير مدعوم حالياً (Demo)', 'Not supported yet (Demo)')}>{tr('تصدير CSV', 'Export CSV')}</Button>
      </div>
      <DataTable rows={list} caption={tr('المستخدمون', 'Users')} empty={<span className="muted">{tr('لا يوجد مستخدمون مطابقون.', 'No matching users.')}</span>} columns={[
        { key: 'name', label: tr('المستخدم', 'User'), render: (u) => <Link to={`/admin/users/${u.id}`} className="stack-8" style={{ gap: 0 }}><span className="cell-strong">{u.name}</span><span className="t-caption muted">{u.email}</span></Link> },
        { key: 'role', label: tr('الدور', 'Role'), render: (u) => <Badge tone={u.role === 'Admin' ? 'rented' : 'neutral'}>{u.role}</Badge> },
        { key: 'status', label: tr('الحالة', 'Status'), render: (u) => <Badge tone={u.status === 'active' ? 'available' : 'sold'}>{u.status === 'active' ? tr('نشط', 'Active') : tr('معطّل', 'Disabled')}</Badge> },
        { key: 'createdAt', label: tr('تاريخ الإنشاء', 'Created'), render: (u) => <span className="t-num">{date(u.createdAt)}</span> },
        { key: 'lastLogin', label: tr('آخر دخول', 'Last sign-in'), render: (u) => <span className="t-num">{date(u.lastLogin, true)}</span> },
        { key: 'valuations', label: tr('التقييمات', 'Valuations'), render: (u) => <span className="t-num">{u.valuations}</span> },
        { key: 'act', label: tr('إجراء', 'Action'), render: (u) => (u.id === me.id || u.role === 'Admin')
          ? <span className="t-caption muted">{tr('لا يمكن تعديل حسابات المدير من هنا', 'Admin accounts cannot be changed here')}</span>
          : <Button size="sm" variant={u.status === 'active' ? 'tertiary' : 'secondary'} onClick={() => setTarget(u)}>{u.status === 'active' ? tr('تعطيل', 'Disable') : tr('تفعيل', 'Enable')}</Button> },
      ]} />
      <span className="t-caption muted">{tr('بيانات تجريبية', 'Demo data')}</span>
      <ConfirmDialog open={!!target} title={target ? (target.status === 'active' ? tr(`تعطيل حساب «${target.name}»؟`, `Disable "${target.name}"?`) : tr(`تفعيل حساب «${target.name}»؟`, `Enable "${target.name}"?`)) : ''}
        tone={target?.status === 'active' ? 'destructive' : 'primary'} confirmLabel={target?.status === 'active' ? tr('تأكيد التعطيل', 'Confirm disable') : tr('تأكيد التفعيل', 'Confirm enable')}
        changes={target?.status === 'active' ? [
          { icon: 'x', tone: 'bad', text: tr('لن يتمكن المستخدم من تسجيل الدخول', 'The user will not be able to sign in') },
          { icon: 'check', tone: 'good', text: tr('تبقى بياناته محفوظة ويمكن إعادة التفعيل', 'Their data is kept and the account can be re-enabled') },
          { icon: 'file', text: tr('يُسجّل الإجراء في سجل التدقيق (إن كان مدعوماً)', 'The action is recorded in the audit log (if supported)') },
        ] : [{ icon: 'check', tone: 'good', text: tr('سيتمكن المستخدم من تسجيل الدخول مجدداً', 'The user will be able to sign in again') }]}
        onCancel={() => setTarget(null)} onConfirm={confirm} />
    </div>
  )
}

export function AdminUserDetail({ params }) {
  const { tr, date } = useI18n()
  const toast = useToast()
  const [users, setUsers] = useAdminUsers()
  const u = users.find((x) => x.id === params.id)
  const [open, setOpen] = useState(false)
  if (!u) return <NotFoundPage embedded />
  const isAdminAcc = u.role === 'Admin'
  return (
    <div className="split">
      <div className="stack-24">
        <div className="card stack-8">
          <h2 className="card-title">{tr('بيانات الحساب', 'Account details')}</h2>
          <KV label={tr('الاسم', 'Name')} value={u.name} />
          <KV label={tr('البريد', 'Email')} value={u.email} />
          <KV label={tr('الدور', 'Role')} value={u.role} />
          <KV label={tr('الحالة', 'Status')} value={u.status === 'active' ? tr('نشط', 'Active') : tr('معطّل', 'Disabled')} />
          <KV label={tr('تاريخ الإنشاء', 'Created')} value={<span className="t-num">{date(u.createdAt)}</span>} />
          <KV label={tr('آخر دخول', 'Last sign-in')} value={<span className="t-num">{date(u.lastLogin, true)}</span>} />
        </div>
        <div className="card stack-8">
          <h2 className="card-title">{tr('ملخص تشغيلي', 'Operational summary')}</h2>
          <KV label={tr('عدد التقييمات', 'Valuations')} value={<span className="t-num">{u.valuations}</span>} />
          <KV label={tr('عدد المحادثات', 'Conversations')} value={<span className="t-num">{u.conversations}</span>} />
          <Note icon="lock">{tr('محتوى المحادثات والتقييمات الخاصة غير معروض للمدير افتراضياً (خصوصية).', 'Private conversation and valuation content is not shown to admins by default (privacy).')}</Note>
        </div>
      </div>
      <aside className="stack">
        <div className="card stack">
          <h2 className="card-title">{tr('إجراءات إدارية', 'Admin actions')}</h2>
          {isAdminAcc ? <Note>{tr('لا يمكن تعطيل حساب مدير من هذه الواجهة.', 'Admin accounts cannot be disabled from this screen.')}</Note> : (
            <Button variant={u.status === 'active' ? 'destructive' : 'secondary'} icon={u.status === 'active' ? 'lock' : 'check'} onClick={() => setOpen(true)} block>{u.status === 'active' ? tr('تعطيل الحساب', 'Disable account') : tr('تفعيل الحساب', 'Enable account')}</Button>
          )}
          <p className="t-caption muted">{tr('كل إجراء حساس يتطلب تأكيداً ويُسجّل في سجل التدقيق إن كان مدعوماً.', 'Every sensitive action requires confirmation and is audit-logged where supported.')}</p>
        </div>
        <div className="card stack">
          <h2 className="card-title">{tr('الدور', 'Role')}</h2>
          <TextField label={tr('الدور الحالي', 'Current role')} value={u.role} disabled help={tr('تغيير الدور قرار يحتاج آلية موافقة — غير متاح من الواجهة', 'Role changes need an approval process — not available in the UI')} />
        </div>
      </aside>
      <ConfirmDialog open={open} title={u.status === 'active' ? tr(`تعطيل حساب «${u.name}»؟`, `Disable "${u.name}"?`) : tr(`تفعيل حساب «${u.name}»؟`, `Enable "${u.name}"?`)}
        tone={u.status === 'active' ? 'destructive' : 'primary'}
        changes={[{ icon: u.status === 'active' ? 'x' : 'check', tone: u.status === 'active' ? 'bad' : 'good', text: u.status === 'active' ? tr('لن يتمكن من تسجيل الدخول', 'They will not be able to sign in') : tr('سيتمكن من تسجيل الدخول', 'They will be able to sign in') }]}
        onCancel={() => setOpen(false)} onConfirm={() => { setUsers(users.map((x) => (x.id === u.id ? { ...x, status: x.status === 'active' ? 'disabled' : 'active' } : x))); setOpen(false); toast.success(tr('تم تحديث حالة الحساب.', 'Account status updated.')) }} />
    </div>
  )
}

export function AdminPermissions() {
  const { tr, lang } = useI18n()
  const toneOf = { ok: 'available', neutral: 'neutral', assumption: 'uncertain', off: 'sold', deny: 'error' }
  const cell = ([key, tone]) => <Badge tone={toneOf[tone]}>{PERMISSION_LABELS[key][lang === 'ar' ? 0 : 1]}</Badge>
  return (
    <div className="stack-24">
      <div className="grid grid-2">
        <div className="card stack-8"><div className="row"><span className="icon-box"><Icon name="user" size={20} /></span><h2 className="card-title">User — {tr('المستخدم / المستثمر', 'User / investor')}</h2></div>
          <p className="t-small muted">{tr('بحث، تقييم، بحث بصري، مستشار، وبياناته الخاصة فقط.', 'Search, valuation, visual search, advisor — and only their own data.')}</p></div>
        <div className="card stack-8"><div className="row"><span className="icon-box"><Icon name="shield" size={20} /></span><h2 className="card-title">Admin — {tr('مدير النظام', 'System administrator')}</h2></div>
          <p className="t-small muted">{tr('لوحة إدارة منفصلة: مستخدمون، بيانات، مصادر، صرف، نماذج، مراقبة.', 'Separate admin panel: users, data, sources, FX, models, monitoring.')}</p></div>
      </div>
      <Note tone="warn">{tr('الدوران الوحيدان هما User و Admin. «الزائر» حالة قبل تسجيل الدخول وليس دوراً. لا يوجد Super Admin. الصلاحيات تُفرض على المسارات والـ API وليس بإخفاء الروابط فقط.', 'The only roles are User and Admin. "Guest" is a pre-sign-in state, not a role. There is no Super Admin. Permissions are enforced on routes and the API, not just by hiding links.')}</Note>
      <DataTable rowKey="k" caption={tr('مصفوفة الصلاحيات', 'Permission matrix')} rows={PERMISSION_MATRIX.map((r, i) => ({ ...r, k: i }))} columns={[
        { key: 'fn', label: tr('الوظيفة / البيانات', 'Function / data'), render: (r) => <span className="cell-strong">{r.fn[lang]}</span> },
        { key: 'guest', label: tr('زائر غير مسجّل', 'Guest (not signed in)'), render: (r) => cell(r.guest) },
        { key: 'user', label: 'User', render: (r) => cell(r.user) },
        { key: 'admin', label: 'Admin', render: (r) => cell(r.admin) },
      ]} />
      <span className="t-caption muted">{tr('شارات «غير مؤكد» = افتراضات منتج قابلة للمراجعة لسلوك الزائر.', '"Unconfirmed" badges mark reviewable product assumptions for guest behaviour.')}</span>
    </div>
  )
}

export function AdminProfile() {
  const { tr, date } = useI18n()
  const { user, logout } = useAuth()
  const { navigate } = useRouter()
  const toast = useToast()
  const [pw, setPw] = useState({ current: '', next: '' })
  return (
    <div className="split split-320">
      <div className="stack-24">
        <div className="card stack">
          <h2 className="card-title">{tr('بيانات المدير', 'Administrator details')}</h2>
          <div className="form-grid">
            <TextField label={tr('الاسم', 'Name')} defaultValue={user.name} />
            <TextField label={tr('البريد', 'Email')} value={user.email} disabled />
          </div>
          <TextField label={tr('الدور', 'Role')} value={tr('Admin — لا يمكن تغييره ذاتياً', 'Admin — cannot be self-changed')} disabled />
        </div>
        <form className="card stack" onSubmit={(e) => { e.preventDefault(); if (pw.next.length < 8) return toast.error(tr('كلمة المرور قصيرة', 'Password too short')); setPw({ current: '', next: '' }); toast.success(tr('تم تحديث كلمة المرور (تجريبي)', 'Password updated (demo)')) }}>
          <h2 className="card-title">{tr('كلمة المرور والجلسات', 'Password & sessions')}</h2>
          <div className="form-grid">
            <TextField type="password" label={tr('كلمة المرور الحالية', 'Current password')} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
            <TextField type="password" label={tr('الجديدة', 'New password')} value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} help={tr('8 أحرف على الأقل', 'At least 8 characters')} />
          </div>
          <KV label={tr('مدة الجلسة', 'Session timeout')} value={tr('30 دقيقة من عدم النشاط', '30 minutes of inactivity')} />
          <KV label={tr('آخر دخول', 'Last sign-in')} value={<span className="t-num">{date('2026-11-27T18:01:00', true)}</span>} />
          <div className="row"><Button type="submit" icon="key">{tr('تحديث كلمة المرور', 'Update password')}</Button><Button variant="destructive" icon="logout" onClick={() => { logout(); navigate('/login') }}>{tr('تسجيل الخروج', 'Sign out')}</Button></div>
        </form>
      </div>
      <aside><Note tone="warn">{tr('لا يستطيع المدير رفع صلاحياته أو تغيير دوره من الواجهة. أي صلاحية أعلى قرار يحتاج موافقة.', 'Admins cannot raise their own permissions or change their role in the UI. Any higher privilege requires an approval decision.')}</Note></aside>
    </div>
  )
}

