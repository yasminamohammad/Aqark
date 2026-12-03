import { useEffect, useRef, useState } from 'react'
import Icon from '../ui/Icon'
import { DemoTag } from '../ui/Badge'
import { KV } from '../ui/Data'
import { Link } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useFx } from '../../context/AppDataContext'

/* Shows the exchange rate used for valuations. Never invents a number:
   when there is no rate, it says "غير متاح حالياً". */
export default function CurrencyRateIndicator() {
  const { rate, demo, loading } = useFx()
  const { tr, num, date, lang, t } = useI18n()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return undefined
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  const available = !!rate && !loading
  return (
    <div className="fx" ref={ref}>
      <button type="button" className={'fx-trigger' + (available ? '' : ' unavailable')} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="currency" size={18} className="fx-icon" />
        <span>
          <span className="fx-rate" style={{ display: 'block' }}>{available ? `1 ${rate.base} = ${num(rate.value)} ${t('syp')}` : t('fxUnavailable')}</span>
          <span className="fx-meta" style={{ display: 'block' }}>{available ? `${rate.source[lang]} · ${date(rate.updatedAt, true)}` : tr('لا توجد بيانات محدّثة', 'No up-to-date data')}</span>
        </span>
        <Icon name="chevronD" size={16} className="muted" />
      </button>
      {open && (
        <div className="fx-panel" role="dialog" aria-label={tr('تفاصيل سعر الصرف', 'Exchange rate details')}>
          <div className="row-between"><strong className="heading">{tr('سعر الصرف المستخدم', 'Exchange rate in use')}</strong>{demo && <DemoTag />}</div>
          {available ? (
            <>
              <KV label={tr('العملة', 'Currency')} value={`${rate.base} → SYP`} />
              <KV label={tr('القيمة', 'Value')} value={<span className="t-num">{num(rate.value)} {t('syp')}</span>} />
              <KV label={tr('المصدر', 'Source')} value={rate.source[lang]} />
              <KV label={tr('آخر تحديث', 'Last updated')} value={<span className="t-num">{date(rate.updatedAt, true)}</span>} />
            </>
          ) : <p className="t-small muted">{tr('غير متاح حالياً. تُعرض القيم بالليرة السورية فقط.', 'Unavailable right now. Values are shown in SYP only.')}</p>}
          <p className="t-caption muted">{tr('للقراءة فقط — لا يمكن للمستخدم تعديل سعر الصرف.', 'Read-only — users cannot edit the rate.')}</p>
          <Link to="/currency" className="link-btn" onClick={() => setOpen(false)}>{tr('سجل أسعار الصرف', 'Rate history')}</Link>
        </div>
      )}
    </div>
  )
}
