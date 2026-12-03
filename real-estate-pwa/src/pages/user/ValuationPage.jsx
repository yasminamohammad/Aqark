import { useState } from 'react'
import Button from '../../components/ui/Button'
import { KV, PageHeader } from '../../components/ui/Data'
import { Note } from '../../components/ui/Feedback'
import ValuationForm, { EMPTY_VALUATION } from '../../components/valuation/ValuationForm'
import { useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { useFx } from '../../context/AppDataContext'
import { estimate } from '../../services/valuationEngine'
import { storage } from '../../services/storage'
import { DISTRICTS, PROPERTY_TYPES } from '../../data/demo'

export default function ValuationPage() {
  const { tr, lang } = useI18n()
  const { navigate } = useRouter()
  const { isAuthenticated } = useAuth()
  const { rate } = useFx()
  const [value, setValue] = useState(() => storage.get('valuationDraft', EMPTY_VALUATION))
  const update = (v) => { setValue(v); storage.set('valuationDraft', v) }
  const filled = Object.entries(value).filter(([k, v]) => k !== 'currency' && v !== '' && v != null).length
  const total = Object.keys(EMPTY_VALUATION).length - 1

  const submit = (v) => {
    const result = estimate(v, rate)
    storage.set('lastValuation', result)
    navigate('/valuation/result')
  }
  const type = PROPERTY_TYPES.find((p) => p.key === value.type)

  return (
    <div className="stack-24">
      <PageHeader title={tr('احصل على تقدير لقيمة العقار', 'Get a property value estimate')} subtitle={tr('املأ الحقول المطلوبة (*) — النتيجة نطاق متوقع وليست «سعراً حقيقياً».', 'Fill in the required fields (*) — the result is an expected range, not "the real price".')} />
      <div className="split">
        <ValuationForm value={value} onChange={update} onSubmit={submit} onReset={() => update(EMPTY_VALUATION)} />
        <aside className="stack sticky-aside">
          <div className="card stack">
            <h2 className="card-title">{tr('ملخص الإدخال', 'Input summary')}</h2>
            <KV label={tr('الموقع', 'Location')} value={value.district ? DISTRICTS[value.district][lang] : '—'} />
            <KV label={tr('النوع', 'Type')} value={type ? type[lang] : '—'} />
            <KV label={tr('المساحة', 'Area')} value={value.area ? `${value.area} م²` : '—'} />
            <KV label={tr('الحقول المكتملة', 'Completed fields')} value={<span className="t-num">{filled} / {total}</span>} />
            <hr className="divider" />
            <Button type="submit" form="valuation-form" icon="calc" block>{tr('احسب التقدير', 'Calculate estimate')}</Button>
            <Button variant="tertiary" block onClick={() => update(EMPTY_VALUATION)}>{tr('مسح النموذج', 'Reset form')}</Button>
          </div>
          {!isAuthenticated && <Note tone="warn">{tr('كزائر يمكنك تجربة التقييم دون حفظ. سجّل الدخول لحفظ النتيجة في سجل تقييماتك. (افتراض قابل للمراجعة)', 'As a guest you can try a valuation without saving. Sign in to keep it in your history. (Reviewable assumption)')}</Note>}
          <Note>{tr('سيُربط التقدير بأقرب سعر صرف متاح، مع إظهار المصدر وتاريخ التحديث.', 'The estimate is linked to the nearest available exchange rate, with source and update time.')}</Note>
          <Note tone="warn" icon="alert">{tr('نموذج التنبؤ الفعلي غير متصل بعد — النتيجة من معادلة تجريبية للعرض.', 'The real prediction model is not connected yet — results come from a demo formula.')}</Note>
        </aside>
      </div>
    </div>
  )
}
