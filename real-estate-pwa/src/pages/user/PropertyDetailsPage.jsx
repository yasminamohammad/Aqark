import { useMemo, useState } from 'react'
import Icon from '../../components/ui/Icon'
import Button from '../../components/ui/Button'
import { DemoTag, DiffBadge, ListingBadges } from '../../components/ui/Badge'
import { KV, SectionHead } from '../../components/ui/Data'
import { Note } from '../../components/ui/Feedback'
import PropertyImage from '../../components/property/PropertyImage'
import PropertyCard, { propertyLocation } from '../../components/property/PropertyCard'
import MapView from '../../components/property/MapView'
import { Link } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useFx, useToast, useUserData } from '../../context/AppDataContext'
import { PROPERTIES, SOURCES, FINISHING, DISTRICTS } from '../../data/demo'
import { estimateForProperty } from '../../services/valuationEngine'
import NotFoundPage from '../system/NotFoundPage'

export default function PropertyDetailsPage({ params }) {
  const { tr, t, lang, num, compact, date } = useI18n()
  const { rate } = useFx()
  const data = useUserData()
  const toast = useToast()
  const p = PROPERTIES.find((x) => x.id === params.id)
  const [photo, setPhoto] = useState(0)
  const est = useMemo(() => (p ? estimateForProperty(p, rate) : null), [p, rate])
  if (!p) return <NotFoundPage embedded />

  const fav = data.isFavorite(p.id)
  const similarSpecs = PROPERTIES.filter((x) => x.id !== p.id && x.listing === p.listing && x.type === p.type).slice(0, 4)
  const similarVisual = PROPERTIES.filter((x) => x.id !== p.id && x.type === p.type).reverse().slice(0, 4)
  const fin = FINISHING.find((f) => f.key === p.finishing)
  const yes = tr('متوفر', 'Yes'), no = tr('غير متوفر', 'No')
  const specs = [
    ['area', tr('المساحة', 'Area'), `${p.area} ${t('sqm')}`], ['bed', tr('الغرف', 'Rooms'), p.rooms || '—'], ['bath', tr('الحمامات', 'Bathrooms'), p.baths || '—'],
    ['building', tr('الطابق', 'Floor'), p.floor === 0 ? tr('أرضي', 'Ground') : p.floor], ['clock', tr('عمر البناء', 'Building age'), p.age ? `${p.age} ${tr('سنوات', 'years')}` : '—'], ['check', tr('الإكساء', 'Finishing'), fin ? fin[lang] : '—'],
    ['activity', tr('المصعد', 'Elevator'), p.elevator ? yes : no], ['map', tr('موقف سيارات', 'Parking'), p.parking ? yes : no], ['eye', tr('الإطلالة', 'View'), p.view?.[lang] || '—'],
  ]
  const toggleFav = () => { if (!data.canPersist) return toast.info(tr('سجّل الدخول لحفظ العقار.', 'Sign in to save.')); data.toggleFavorite(p.id); toast.success(fav ? tr('أُزيل من المفضلة', 'Removed') : tr('أُضيف إلى المفضلة', 'Saved')) }
  const toggleCompare = () => { if (!data.canPersist) return toast.info(tr('سجّل الدخول لاستخدام المقارنة.', 'Sign in to compare.')); data.toggleCompare(p.id); toast.success(tr('تم تحديث قائمة المقارنة', 'Compare list updated')) }

  return (
    <div className="stack-24">
      <nav className="breadcrumbs" aria-label={tr('مسار التنقل', 'Breadcrumb')}>
        <Link to="/">{t('nav.home')}</Link><Icon name="chevronR" size={14} />
        <Link to="/properties">{t('nav.explore')}</Link><Icon name="chevronR" size={14} />
        <span aria-current="page">{p.title[lang]}</span>
      </nav>
      <div className="row-between" style={{ alignItems: 'flex-end' }}>
        <div className="stack-8">
          <div className="row" style={{ gap: 6 }}><ListingBadges property={p} /><DemoTag /></div>
          <h1 className="t-h1 heading">{p.title[lang]}</h1>
          <span className="row muted" style={{ gap: 6 }}><Icon name="pin" size={18} />{propertyLocation(p, lang)}</span>
        </div>
        <div className="row">
          <Button variant="secondary" icon="heart" onClick={toggleFav} aria-pressed={fav}>{fav ? tr('محفوظ', 'Saved') : t('save')}</Button>
          <Button variant="secondary" icon="share" onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success(tr('تم نسخ الرابط', 'Link copied')) }}>{t('share')}</Button>
          <Button variant="tertiary" icon="compare" onClick={toggleCompare}>{data.inCompare(p.id) ? tr('في المقارنة', 'In compare') : tr('إضافة للمقارنة', 'Add to compare')}</Button>
        </div>
      </div>

      <div className="gallery">
        <div className="gallery-main"><PropertyImage src={p.photos[photo]} alt={p.title[lang]} /></div>
        <div className="gallery-thumbs">
          {p.photos.slice(0, 4).map((src, i) => (
            <button key={src + i} type="button" className={i === photo ? 'active' : ''} onClick={() => setPhoto(i)} aria-label={tr('صورة', 'Photo') + ' ' + (i + 1)}>
              <PropertyImage src={src} alt="" tone={i + 1} />
            </button>
          ))}
        </div>
      </div>
      <p className="t-caption muted">{t('illustrativePhotos')}</p>

      <div className="split">
        <div className="stack-24">
          <section className="card stack"><h2 className="t-h3 heading">{tr('الوصف', 'Description')}</h2><p>{p.desc[lang]}</p></section>
          <section className="card stack">
            <h2 className="t-h3 heading">{tr('المواصفات', 'Specifications')}</h2>
            <div className="spec-grid">
              {specs.map(([ic, l, v]) => <div className="spec" key={l}><span className="icon-box"><Icon name={ic} size={18} /></span><span><small>{l}</small><strong>{v}</strong></span></div>)}
            </div>
          </section>
          <section className="card stack-8">
            <h2 className="t-h4 heading">{tr('مصدر الإعلان', 'Listing source')}</h2>
            <KV label={tr('المصدر', 'Source')} value={SOURCES[p.source]?.[lang]} />
            <KV label={tr('تاريخ الرصد', 'Observed on')} value={<span className="t-num">{date(p.observedAt)}</span>} />
            <KV label={tr('آخر تحديث', 'Last updated')} value={<span className="t-num">{date(p.updatedAt)}</span>} />
            <KV label={tr('معرّف السجل', 'Record ID')} value={<span className="t-num">PR-{p.id}</span>} />
          </section>
          <section className="card stack">
            <h2 className="t-h4 heading">{tr('الموقع', 'Location')}</h2>
            <MapView properties={[p]} selectedId={p.id} compact showPopup={false} />
            <p className="t-caption muted">{tr('يظهر الموقع على مستوى المنطقة فقط إلى أن تتوفر إحداثيات موثوقة.', 'Location is shown at district level until verified coordinates are available.')}</p>
          </section>
        </div>
        <aside className="stack sticky-aside">
          <div className="card stack" style={{ boxShadow: 'var(--shadow-md)' }}>
            <span className="muted t-small">{tr('السعر المعروض', 'Listed price')}</span>
            <div className="row" style={{ gap: 6 }}><strong className="t-price-l heading">{num(p.price)}</strong><span className="muted">{t('syp')}{p.listing === 'rent' ? ` ${t('perMonth')}` : ''}</span></div>
            <div className="estimate-box">
              <span className="t-label accent">{tr('تقدير الذكاء الاصطناعي — نطاق متوقع', 'AI estimate — expected range')}</span>
              <strong className="t-price heading t-num">{compact(est.low)} – {compact(est.high)} {t('syp')}</strong>
              {est.usd && <span className="t-caption muted t-num">≈ ${num(Math.round(est.usd.low))} – ${num(Math.round(est.usd.high))} · FX {num(rate.value)}</span>}
            </div>
            <div className="row"><DiffBadge position={est.diff?.position} pct={est.diff?.pct} /><span className="t-caption muted">{tr('صياغة محايدة — ليست حكماً على الصفقة', 'Neutral wording — not a deal verdict')}</span></div>
            <hr className="divider" />
            {est.pricePerSqm && <KV label={tr('سعر المتر المعروض', 'Listed price / m²')} value={<span className="t-num">{num(p.price / p.area)}</span>} />}
            <KV label={tr('متوسط المنطقة (تجريبي)', 'District average (demo)')} value={<span className="t-num">{num(DISTRICTS[p.district].pricePerSqm)}</span>} />
            <KV label={tr('سعر الصرف المستخدم', 'Exchange rate used')} value={rate ? <span className="t-num">{num(rate.value)} · {date(rate.updatedAt, true)}</span> : t('fxUnavailable')} />
            <Button to={`/valuation/result?property=${p.id}`} icon="calc" block>{tr('احصل على تقييم تفصيلي', 'Get detailed valuation')}</Button>
            <Button to={`/assistant?property=${p.id}`} variant="secondary" icon="chat" block>{tr('اسأل المستشار عن هذا العقار', 'Ask the advisor about this property')}</Button>
          </div>
          <Note tone="warn">{tr('التقدير استرشادي ولا يمثّل «السعر الحقيقي». لا نعرض نسبة ثقة لأن النموذج لا ينتجها حالياً.', 'The estimate is indicative, not "the real price". No confidence score is shown because the model does not produce one.')}</Note>
        </aside>
      </div>

      <section className="stack">
        <SectionHead title={tr('عقارات مشابهة بالمواصفات', 'Similar by specifications')} subtitle={tr('نفس نوع العقار والإعلان', 'Same property and listing type')} />
        <div className="grid grid-4">{similarSpecs.map((x, i) => <PropertyCard key={x.id} property={x} index={i} />)}</div>
      </section>
      <section className="stack">
        <SectionHead title={tr('عقارات مشابهة بصرياً', 'Visually similar')} subtitle={tr('بحسب السمات البصرية للصور فقط — لا تعني تطابق الموقع أو السعر', 'Based on visual features only — not location or price')} />
        <div className="grid grid-4">{similarVisual.map((x, i) => <PropertyCard key={x.id} property={x} index={i + 1} />)}</div>
      </section>
    </div>
  )
}
