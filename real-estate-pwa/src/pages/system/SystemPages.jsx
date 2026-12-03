import Icon from '../../components/ui/Icon'
import Button from '../../components/ui/Button'
import Brand from '../../components/layout/Brand'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'

function MessagePage({ icon, tone, code, title, body, actions, embedded }) {
  const card = (
    <div className="message-card">
      <span className="state-icon" style={{ width: 72, height: 72 }}><Icon name={icon} size={32} className={tone} /></span>
      {code && <span className="code">{code}</span>}
      <h1 className="t-h2 heading">{title}</h1>
      <p className="muted">{body}</p>
      <div className="row" style={{ justifyContent: 'center' }}>{actions}</div>
    </div>
  )
  if (embedded) return <div className="centered-page" style={{ minHeight: '60vh' }}>{card}</div>
  return <div className="centered-page"><Brand />{card}</div>
}

/* 403 — shown inside the current layout; reveals no protected data. */
export function AccessDeniedPage({ embedded }) {
  const { tr } = useI18n()
  const { isAuthenticated } = useAuth()
  return <MessagePage embedded={embedded} icon="lock" tone="warning" code="403" title={tr('لا تملك صلاحية الوصول إلى هذه الصفحة', 'You do not have access to this page')}
    body={tr('هذه الصفحة مخصصة لمدير النظام. لم يتم عرض أي بيانات محمية. إن كنت تعتقد أن هذا خطأ تواصل مع الإدارة.', 'This page is for system administrators. No protected data was shown. Contact the administrator if you think this is a mistake.')}
    actions={<><Button to="/" icon="home">{tr('العودة إلى الرئيسية', 'Back to home')}</Button>{isAuthenticated ? null : <Button to="/login" variant="secondary" icon="user">{tr('تسجيل الدخول', 'Sign in')}</Button>}</>} />
}

export function NotFoundPage({ embedded }) {
  const { tr } = useI18n()
  return <MessagePage embedded={embedded} icon="search" tone="muted" code="404" title={tr('الصفحة غير موجودة', 'Page not found')}
    body={tr('ربما تغيّر الرابط أو حُذف السجل. تحقق من العنوان أو عد إلى الصفحة الرئيسية.', 'The link may have changed or the record was removed. Check the address or go back home.')}
    actions={<><Button to="/" icon="home">{tr('العودة إلى الرئيسية', 'Back to home')}</Button><Button to="/properties" variant="secondary" icon="explore">{tr('استكشف العقارات', 'Explore properties')}</Button></>} />
}

export function SessionExpiredPage() {
  const { tr } = useI18n()
  const { clearExpired } = useAuth()
  return <MessagePage icon="clock" tone="warning" title={tr('انتهت جلستك', 'Your session has expired')}
    body={tr('لحماية حسابك انتهت الجلسة بعد فترة من عدم النشاط. سجّل الدخول للمتابعة — لن تفقد تقييماتك المحفوظة.', 'For your security the session ended after inactivity. Sign in to continue — your saved valuations are kept.')}
    actions={<Button to="/login" icon="logout" onClick={clearExpired}>{tr('تسجيل الدخول مجدداً', 'Sign in again')}</Button>} />
}
