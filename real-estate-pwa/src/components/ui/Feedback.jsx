import { useEffect, useRef } from 'react'
import Icon from './Icon'
import Button from './Button'
import { useI18n } from '../../i18n/I18nProvider'

export function Note({ tone, icon = 'info', children }) {
  return (
    <div className={'note' + (tone ? ' note-' + tone : '')}>
      <Icon name={icon} size={18} />
      <div>{children}</div>
    </div>
  )
}

export function EmptyState({ title, description, action, icon = 'image' }) {
  return (
    <div className="state">
      <span className="state-icon"><Icon name={icon} size={26} /></span>
      <h3 className="t-h4 heading">{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}

/* Static loading state — deliberately no spinner/shimmer (brief §3) */
export function LoadingState({ title }) {
  const { tr } = useI18n()
  return (
    <div className="state" aria-busy="true">
      <span className="state-icon"><Icon name="clock" size={26} /></span>
      <h3 className="t-h4 heading">{title || tr('جارٍ تحميل البيانات…', 'Loading data…')}</h3>
      <div className="static-progress" aria-hidden="true" />
    </div>
  )
}

export function ErrorState({ title, description, onRetry }) {
  const { tr, t } = useI18n()
  return (
    <div className="state" role="alert">
      <span className="state-icon error"><Icon name="alert" size={26} /></span>
      <h3 className="t-h4 heading">{title || tr('تعذّر تحميل البيانات', 'Could not load data')}</h3>
      <p>{description || tr('حدث خطأ في الاتصال بالخادم. يمكنك إعادة المحاولة.', 'A server connection error occurred. You can try again.')}</p>
      {onRetry && <Button variant="secondary" icon="refresh" onClick={onRetry}>{t('retry')}</Button>}
    </div>
  )
}

export function ConfirmDialog({ open, title, changes = [], confirmLabel, tone = 'destructive', onConfirm, onCancel, children }) {
  const { t, tr } = useI18n()
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => { if (e.key === 'Escape') onCancel() }
    document.addEventListener('keydown', onKey)
    ref.current?.focus()
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onCancel])
  if (!open) return null
  return (
    <div className="dialog-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel() }}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" tabIndex={-1} ref={ref}>
        <div className="row row-nowrap">
          <span className="icon-box" style={{ background: 'var(--neutral-50)', color: tone === 'destructive' ? 'var(--red-500)' : 'var(--amber-600)' }}><Icon name="alert" size={22} /></span>
          <h2 id="dlg-title" className="t-h3 heading">{title}</h2>
        </div>
        {changes.length > 0 && (
          <div className="dialog-changes">
            <strong className="heading">{tr('ما الذي سيتغير:', 'What will change:')}</strong>
            {changes.map((c, i) => (
              <span key={i} className="row row-nowrap" style={{ gap: 8 }}>
                <Icon name={c.icon || 'info'} size={16} className={c.tone === 'bad' ? 'danger' : c.tone === 'good' ? 'success' : 'muted'} />
                {c.text}
              </span>
            ))}
          </div>
        )}
        {children}
        <div className="row">
          <Button variant={tone} icon="check" onClick={onConfirm}>{confirmLabel || t('confirm')}</Button>
          <Button variant="secondary" onClick={onCancel}>{t('cancel')}</Button>
        </div>
      </div>
    </div>
  )
}
