import { useState } from 'react'
import Icon from '../../components/ui/Icon'
import Button from '../../components/ui/Button'
import { TextField, Checkbox } from '../../components/ui/Form'
import { Tabs } from '../../components/ui/Data'
import { Note } from '../../components/ui/Feedback'
import { Link, useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  const { tr, t } = useI18n()
  const { login } = useAuth()
  const { navigate, query } = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [failed, setFailed] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!EMAIL.test(form.email)) errs.email = tr('صيغة البريد غير صحيحة', 'Invalid email format')
    if (!form.password) errs.password = tr('هذا الحقل مطلوب', 'Required')
    setErrors(errs); setFailed('')
    if (Object.keys(errs).length) return
    try {
      const u = await login(form.email, form.password)
      // Redirect by the role stored on the account — never by a UI choice.
      const back = query.next && !query.next.startsWith('/admin') ? query.next : null
      navigate(u.role === 'Admin' ? (query.next?.startsWith('/admin') ? query.next : '/admin') : back || '/', { replace: true })
    } catch (err) {
      setFailed(err.message === 'disabled' ? tr('هذا الحساب معطّل. تواصل مع الإدارة.', 'This account is disabled. Contact the administrator.') : tr('البريد أو كلمة المرور غير صحيحة.', 'Incorrect email or password.'))
    }
  }
  return (
    <form className="auth-card" onSubmit={submit} noValidate>
      <div className="stack-8"><h1 className="t-h2 heading">{tr('أهلاً بعودتك', 'Welcome back')}</h1><p className="t-small muted">{tr('سجّل الدخول لحفظ تقييماتك ومحادثاتك وعقاراتك المفضلة.', 'Sign in to save your valuations, conversations and favorites.')}</p></div>
      <Tabs value="login" onChange={(v) => v === 'register' && navigate('/register')} items={[{ value: 'login', label: t('nav.login') }, { value: 'register', label: tr('إنشاء حساب', 'Create account') }]} />
      {failed && <Note tone="error" icon="alert">{failed}</Note>}
      <TextField label={tr('البريد الإلكتروني', 'Email')} type="email" autoComplete="email" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      <TextField label={tr('كلمة المرور', 'Password')} type="password" autoComplete="current-password" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      <Link to="/forgot-password" className="link-btn">{tr('نسيت كلمة المرور؟', 'Forgot password?')}</Link>
      <Button type="submit" icon="logout" block>{t('nav.login')}</Button>
      <Note>{tr('بعد نجاح المصادقة يوجّه النظام الحساب حسب الدور المسجّل: User ← واجهة المستخدم، Admin ← لوحة الإدارة. لا يوجد اختيار للدور هنا.', 'After sign-in you are routed by the role stored on your account: User → user app, Admin → admin panel. There is no role picker.')}</Note>
      <details className="t-caption muted">
        <summary>{tr('حسابات تجريبية', 'Demo accounts')}</summary>
        <div className="stack-8" style={{ marginTop: 8 }}>
          <span className="t-num">user@aqaar.ai / demo1234 (User)</span>
          <span className="t-num">admin@aqaar.ai / admin1234 (Admin)</span>
        </div>
      </details>
      <Link to="/" className="center t-label muted">{tr('متابعة كزائر', 'Continue as guest')}</Link>
    </form>
  )
}

export function RegisterPage() {
  const { tr, t } = useI18n()
  const { register } = useAuth()
  const { navigate } = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', terms: false })
  const [errors, setErrors] = useState({})
  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = tr('هذا الحقل مطلوب', 'Required')
    if (!EMAIL.test(form.email)) errs.email = tr('صيغة البريد غير صحيحة', 'Invalid email format')
    if (form.password.length < 8 || !/\d/.test(form.password) || !/[A-Za-z؀-ۿ]/.test(form.password)) errs.password = tr('8 أحرف على الأقل، رقم وحرف', 'At least 8 characters, a number and a letter')
    if (!form.terms) errs.terms = tr('يجب الموافقة على الشروط', 'You must accept the terms')
    setErrors(errs)
    if (Object.keys(errs).length) return
    try { await register(form); navigate('/', { replace: true }) } catch { setErrors({ email: tr('البريد مستخدم مسبقاً', 'Email already registered') }) }
  }
  return (
    <form className="auth-card" onSubmit={submit} noValidate>
      <div className="stack-8"><h1 className="t-h2 heading">{tr('إنشاء حساب جديد', 'Create a new account')}</h1><p className="t-small muted">{tr('كل الحسابات الجديدة تُنشأ بدور User. لا يمكن اختيار Admin من التسجيل العام.', 'All new accounts are created with the User role. Admin cannot be chosen at public sign-up.')}</p></div>
      <Tabs value="register" onChange={(v) => v === 'login' && navigate('/login')} items={[{ value: 'login', label: t('nav.login') }, { value: 'register', label: tr('إنشاء حساب', 'Create account') }]} />
      <TextField label={tr('الاسم الكامل', 'Full name')} autoComplete="name" value={form.name} error={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      <TextField label={tr('البريد الإلكتروني', 'Email')} type="email" autoComplete="email" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      <TextField label={tr('كلمة المرور', 'Password')} type="password" autoComplete="new-password" value={form.password} error={errors.password} help={tr('8 أحرف على الأقل، رقم وحرف', 'At least 8 characters, a number and a letter')} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      <div className={'field' + (errors.terms ? ' has-error' : '')}>
        <Checkbox label={tr('أوافق على شروط الاستخدام وسياسة الخصوصية', 'I agree to the terms of use and privacy policy')} checked={form.terms} onChange={(v) => setForm({ ...form, terms: v })} />
        {errors.terms && <span className="field-help" role="alert">{errors.terms}</span>}
      </div>
      <Button type="submit" icon="user" block>{tr('إنشاء الحساب', 'Create account')}</Button>
    </form>
  )
}

export function ForgotPasswordPage() {
  const { tr } = useI18n()
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)
  return (
    <form className="auth-card" noValidate onSubmit={(e) => { e.preventDefault(); if (!EMAIL.test(email)) { setErr(tr('صيغة البريد غير صحيحة', 'Invalid email format')); return } setErr(''); setSent(true) }}>
      <div className="stack-8"><h1 className="t-h2 heading">{tr('استعادة كلمة المرور', 'Reset password')}</h1><p className="t-small muted">{tr('أدخل بريدك الإلكتروني وسنرسل لك رابطاً لتعيين كلمة مرور جديدة.', 'Enter your email and we will send a link to set a new password.')}</p></div>
      <TextField label={tr('البريد الإلكتروني', 'Email')} type="email" value={email} error={err} onChange={(e) => setEmail(e.target.value)} required />
      <Button type="submit" icon="mail" block>{tr('إرسال رابط الاستعادة', 'Send reset link')}</Button>
      {sent && <Note tone="success" icon="check">{tr('إن كان البريد مسجّلاً ستصلك رسالة خلال دقائق. (يتطلب خدمة بريد في Backend)', 'If the email is registered you will receive a message shortly. (Requires a backend mail service)')}</Note>}
      <Link to="/login" className="center link-btn"><Icon name="chevronL" size={14} /> {tr('العودة إلى تسجيل الدخول', 'Back to sign in')}</Link>
    </form>
  )
}
