import { useMemo } from 'react'
import Button from '../../components/ui/Button'
import { PageHeader, SectionHead } from '../../components/ui/Data'
import { EmptyState, Note } from '../../components/ui/Feedback'
import { LineChart, BarList } from '../../components/ui/Charts'
import ValuationResult from '../../components/valuation/ValuationResult'
import PropertyCard from '../../components/property/PropertyCard'
import { useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useFx, useToast, useUserData } from '../../context/AppDataContext'
import { PROPERTIES, DISTRICTS, PRICE_TREND } from '../../data/demo'
import { estimateForProperty } from '../../services/valuationEngine'
import { storage } from '../../services/storage'

export default function ValuationResultPage() {
  const { tr, lang, num } = useI18n()
  const { query, navigate } = useRouter()
  const { rate } = useFx()
  const data = useUserData()
  const toast = useToast()

  const { result, property } = useMemo(() => {
    if (query.property) {
      const p = PROPERTIES.find((x) => x.id === query.property)
      return { result: p ? estimateForProperty(p, rate) : null, property: p }
    }
    if (query.id) return { result: data.valuations.find((v) => v.id === query.id) || null, property: null }
    return { result: storage.get('lastValuation', null), property: null }
  }, [query.property, query.id, rate, data.valuations])

  if (!result) {
    return <EmptyState icon="calc" title={tr('لا توجد نتيجة تقييم بعد', 'No valuation result yet')} description={tr('ابدأ تقييماً جديداً لعرض النطاق المتوقع.', 'Start a valuation to see the expected range.')} action={<Button to="/valuation" icon="calc">{tr('ابدأ التقييم', 'Start valuation')}</Button>} />
  }
  const district = DISTRICTS[result.input.district] || DISTRICTS.mezzeh
  const comps = (result.comparableIds || []).map((id) => PROPERTIES.find((p) => p.id === id)).filter(Boolean)
  const saved = data.valuations.some((v) => v.id === result.id)
  const save = () => {
    if (!data.canPersist) { toast.info(tr('سجّل الدخول لحفظ النتيجة في سجل تقييماتك.', 'Sign in to save this result.')); return }
    data.saveValuation(result); toast.success(tr('تم حفظ التقييم في سجلك.', 'Valuation saved to your history.'))
  }
  const title = property ? property.title[lang] : `${tr('عقار في', 'Property in')} ${district[lang]}`
  const ppsqm = result.pricePerSqm

  return (
    <div className="stack-24">
      <PageHeader title={`${tr('نتيجة التقييم', 'Valuation result')} — ${title}`}
        subtitle={tr('النتيجة نطاق متوقع من نموذج تجريبي، وليست سعراً حقيقياً.', 'The result is an expected range from a demo model, not a real price.')}
        actions={<>
          <Button variant="secondary" icon="heart" onClick={save} disabled={saved}>{saved ? tr('محفوظ', 'Saved') : tr('حفظ النتيجة', 'Save result')}</Button>
          <Button icon="chat" onClick={() => navigate(property ? `/assistant?property=${property.id}` : '/assistant?q=' + encodeURIComponent(tr('حلل فرق السعر', 'Analyse the price gap')))}>{tr('ناقش النتيجة مع المستشار', 'Discuss with the advisor')}</Button>
        </>} />
      <ValuationResult result={result} />
      <div className="grid grid-2">
        <LineChart title={`${tr('اتجاه متوسط سعر المتر في', 'Avg. price per m² trend in')} ${district[lang]}`} values={PRICE_TREND.mezzeh}
          labels={lang === 'ar' ? ['أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'ت1', 'ت2', 'الآن'] : ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Now']}
          note={tr('مليون ل.س / م² — بيانات تاريخية تجريبية', 'Million SYP / m² — demo historical data')} />
        {ppsqm ? (
          <BarList title={tr('سعر المتر مقارنة بالمنطقة', 'Price per m² vs district')} items={[
            ...(result.offered && result.input.area ? [{ label: tr('السعر المعروض', 'Listed price'), value: result.offered / result.input.area, display: num(result.offered / result.input.area), tone: '' }] : []),
            { label: tr('التقدير الوسطي', 'Estimate midpoint'), value: ppsqm, display: num(ppsqm), tone: 'gold' },
            { label: `${tr('متوسط', 'Average')} ${district[lang]}`, value: district.pricePerSqm, display: num(district.pricePerSqm), tone: 'slate' },
          ]} />
        ) : <Note>{tr('مقارنة سعر المتر غير متاحة لتقييمات الإيجار.', 'Price per m² comparison is not available for rent valuations.')}</Note>}
      </div>
      {comps.length > 0 && (
        <section className="stack">
          <SectionHead title={tr('العقارات المقارنة', 'Comparable properties')} subtitle={tr('عيّنة من العقارات المستخدمة في التقدير', 'A sample of listings used for the estimate')} />
          <div className="grid grid-4">{comps.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}</div>
        </section>
      )}
    </div>
  )
}
