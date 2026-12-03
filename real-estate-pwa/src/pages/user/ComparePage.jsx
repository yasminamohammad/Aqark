import Button from '../../components/ui/Button'
import { DiffBadge } from '../../components/ui/Badge'
import { PageHeader } from '../../components/ui/Data'
import { EmptyState, Note } from '../../components/ui/Feedback'
import PropertyImage from '../../components/property/PropertyImage'
import { propertyLocation } from '../../components/property/PropertyCard'
import { Link } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useFx, useUserData } from '../../context/AppDataContext'
import { PROPERTIES, FINISHING } from '../../data/demo'
import { estimateForProperty, expectedRent, grossYield } from '../../services/valuationEngine'

export default function ComparePage() {
  const { tr, lang, num, compact, date, t } = useI18n()
  const data = useUserData()
  const { rate } = useFx()
  const ids = data.canPersist ? data.compare : ['10482', '10487', '10484']
  const items = ids.map((id) => PROPERTIES.find((p) => p.id === id)).filter(Boolean)
  if (!items.length) return <EmptyState icon="compare" title={tr('قائمة المقارنة فارغة', 'Your compare list is empty')} description={tr('أضف حتى 3 عقارات من صفحة التفاصيل.', 'Add up to 3 properties from a details page.')} action={<Button to="/properties" icon="explore">{t('nav.explore')}</Button>} />
  const rows = items.map((p) => {
    const e = estimateForProperty(p, rate)
    return { p, e, y: p.listing === 'sale' ? grossYield(expectedRent(p), p.price) : null }
  })
  const lines = [
    [tr('السعر المعروض', 'Listed price'), (r) => <span className="t-num">{num(r.p.price)} {t('syp')}</span>],
    [tr('النطاق التقديري', 'Estimated range'), (r) => <span className="t-num">{compact(r.e.low)} – {compact(r.e.high)}</span>],
    [tr('الفرق عن التقدير', 'Gap vs estimate'), (r) => <DiffBadge position={r.e.diff?.position} pct={r.e.diff?.pct} />],
    [tr('سعر المتر', 'Price / m²'), (r) => <span className="t-num">{r.p.listing === 'sale' ? num(r.p.price / r.p.area) : '—'}</span>],
    [tr('المساحة', 'Area'), (r) => <span className="t-num">{r.p.area} {t('sqm')}</span>],
    [tr('الغرف / الحمامات', 'Rooms / baths'), (r) => <span className="t-num">{r.p.rooms} / {r.p.baths}</span>],
    [tr('الطابق', 'Floor'), (r) => (r.p.floor === 0 ? tr('أرضي', 'Ground') : r.p.floor)],
    [tr('الإكساء', 'Finishing'), (r) => FINISHING.find((f) => f.key === r.p.finishing)?.[lang]],
    [tr('العائد الإجمالي المتوقع', 'Expected gross yield'), (r) => <span className="t-num">{r.y ? `${num(r.y, { maximumFractionDigits: 1 })}%` : '—'}</span>],
    [tr('آخر تحديث', 'Last updated'), (r) => <span className="t-num">{date(r.p.updatedAt)}</span>],
  ]
  return (
    <div className="stack-24">
      <PageHeader title={tr('مقارنة العقارات', 'Compare properties')} subtitle={tr('قارن حتى 3 عقارات جنباً إلى جنب', 'Compare up to 3 properties side by side')} actions={<Button to="/properties" variant="secondary" icon="plus">{tr('إضافة عقار', 'Add property')}</Button>} />
      {!data.canPersist && <Note tone="warn">{tr('مثال توضيحي للزائر — سجّل الدخول لبناء قائمة مقارنة خاصة بك.', 'Guest example — sign in to build your own compare list.')}</Note>}
      <div className="table-wrap">
        <table className="table compare-table">
          <thead>
            <tr>
              <th scope="col">{tr('المواصفة', 'Attribute')}</th>
              {rows.map((r, i) => (
                <th key={r.p.id} scope="col">
                  <div className="compare-head">
                    <Link to={`/properties/${r.p.id}`} className="thumb"><PropertyImage src={r.p.photos[0]} alt="" tone={i + 1} /></Link>
                    <Link to={`/properties/${r.p.id}`} className="heading">{r.p.title[lang]}</Link>
                    <span className="t-caption">{propertyLocation(r.p, lang)}</span>
                    {data.canPersist && <Button size="sm" variant="tertiary" icon="x" onClick={() => data.toggleCompare(r.p.id)}>{tr('إزالة', 'Remove')}</Button>}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{lines.map(([label, fn]) => <tr key={label}><td>{label}</td>{rows.map((r) => <td key={r.p.id} className="cell-strong">{fn(r)}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <Note>{tr('جميع القيم بيانات تجريبية. العائد إجمالي وفق افتراض إيجار من عقارات مشابهة — لا يشمل المصاريف.', 'All values are demo data. Yield is gross, based on rents of similar listings — excludes expenses.')}</Note>
    </div>
  )
}
