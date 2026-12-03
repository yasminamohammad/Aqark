import { useState } from 'react'
import Icon from '../../components/ui/Icon'
import Button from '../../components/ui/Button'
import { DemoTag } from '../../components/ui/Badge'
import { KpiCard, SectionHead, Tabs } from '../../components/ui/Data'
import SearchBar from '../../components/property/SearchBar'
import PropertyCard from '../../components/property/PropertyCard'
import PropertyImage from '../../components/property/PropertyImage'
import { Link } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useFx } from '../../context/AppDataContext'
import { PROPERTIES, DISTRICTS } from '../../data/demo'
import { PHOTOS } from '../../data/photos'

export default function HomePage() {
  const { tr, t, num, date, lang } = useI18n()
  const { rate } = useFx()
  const [tab, setTab] = useState('newest')
  const [area, setArea] = useState('mezzeh')
  const d = DISTRICTS[area]
  const inArea = PROPERTIES.filter((p) => p.district === area)
  const rents = inArea.filter((p) => p.listing === 'rent')
  const avgRent = rents.length ? rents.reduce((s, p) => s + p.price, 0) / rents.length : null
  const trending = (tab === 'newest' ? [...PROPERTIES].sort((a, b) => b.id.localeCompare(a.id)) : [...PROPERTIES].sort((a, b) => b.area - a.area)).filter((p) => p.status !== 'sold').slice(0, 4)

  return (
    <div className="stack-40">
      <section className="hero-home">
        <PropertyImage src={PHOTOS.hero} alt="" tone={3} />
        <div className="hero-inner">
          <span className="eyebrow"><Icon name="chart" size={16} />{tr('تقييم عقاري مدعوم بالذكاء الاصطناعي · السوق السوري', 'AI-supported valuation · Syrian market')}</span>
          <h1>{tr('اكتشف العقار المناسب… واعرف قيمته قبل أن تستثمر', 'Find the right property — and know its value before you invest')}</h1>
          <p>{tr('ابحث بذكاء، قارن أسعار السوق، واحصل على تقييم عقاري مدعوم بالذكاء الاصطناعي.', 'Search smart, compare market prices and get an AI-supported property valuation.')}</p>
          <SearchBar />
          <div className="chips">
            <Link className="hero-chip" to="/properties?listing=sale"><Icon name="home" size={16} />{tr('شراء عقار', 'Buy')}</Link>
            <Link className="hero-chip" to="/properties?listing=rent"><Icon name="building" size={16} />{tr('استئجار عقار', 'Rent')}</Link>
            <Link className="hero-chip" to="/valuation"><Icon name="calc" size={16} />{tr('تقييم عقار', 'Value a property')}</Link>
            <Link className="hero-chip" to="/assistant"><Icon name="chart" size={16} />{tr('فرص استثمارية', 'Investment opportunities')}</Link>
          </div>
        </div>
        <span className="hero-credit">{t('illustrativePhotos')}</span>
      </section>

      <section className="stack" aria-labelledby="market">
        <SectionHead title={<span id="market">{tr('مؤشرات السوق', 'Market indicators')}</span>}
          subtitle={tr('جميع الأرقام أدناه بيانات تجريبية للتوضيح فقط', 'All figures below are demo data for illustration only')}
          action={<div className="row"><label className="sr-only" htmlFor="area-sel">{tr('المنطقة', 'District')}</label>
            <select id="area-sel" className="select" style={{ width: 180 }} value={area} onChange={(e) => setArea(e.target.value)}>
              {Object.entries(DISTRICTS).map(([k, x]) => <option key={k} value={k}>{x[lang]}</option>)}
            </select><DemoTag /></div>} />
        <div className="grid grid-4">
          <KpiCard label={tr('متوسط سعر المتر', 'Avg. price per m²')} value={`${num(d.pricePerSqm)}`} meta={`${t('syp')} · ${d[lang]}`} icon="area" />
          <KpiCard label={tr('العقارات المتاحة', 'Available listings')} value={num(PROPERTIES.filter((p) => p.status === 'available').length)} meta={tr('للبيع والإيجار', 'Sale and rent')} icon="building" />
          <KpiCard label={tr('متوسط الإيجار الشهري', 'Avg. monthly rent')} value={avgRent ? num(avgRent) : '—'} meta={avgRent ? t('syp') : tr('لا توجد بيانات كافية', 'Not enough data')} icon="home" />
          <KpiCard label={tr('آخر تحديث لسعر الصرف', 'FX last updated')} value={rate ? date(rate.updatedAt) : tr('غير متاح', 'N/A')} meta={rate ? rate.source[lang] : t('fxUnavailable')} icon="currency" />
        </div>
      </section>

      <section className="stack">
        <SectionHead title={tr('العقارات الرائجة', 'Trending properties')} subtitle={tr('عقارات منشورة ومتاحة للمستخدمين', 'Published listings available to users')}
          action={<Tabs label={tr('ترتيب', 'Order')} value={tab} onChange={setTab} items={[{ value: 'newest', label: tr('الأحدث', 'Newest') }, { value: 'popular', label: tr('الأكثر طلباً', 'Most requested') }]} />} />
        <div className="grid grid-4">{trending.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}</div>
      </section>

      <section className="grid grid-2">
        <div className="card card-lg stack">
          <span className="icon-box"><Icon name="calc" size={22} /></span>
          <h2 className="t-h3 heading">{tr('التقييم الذكي', 'Smart valuation')}</h2>
          <p className="muted">{tr('أدخل مواصفات العقار واحصل على نطاق سعري متوقع، مع سعر الصرف المستخدم ومصدره وتاريخ التحديث، وعدد العقارات المقارنة عند توفره.', 'Enter the property details to get an expected price range, with the exchange rate used, its source and update time, and the number of comparables when available.')}</p>
          <ul className="stack-8">
            {[tr('نطاق متوقع بدل «السعر الحقيقي»', 'An expected range, not "the real price"'), tr('مقارنة السعر المعروض بالتقدير', 'Listed price vs. estimate'), tr('ربط النتيجة بأقرب سعر صرف متاح', 'Linked to the nearest available exchange rate')].map((s) => (
              <li key={s} className="row row-nowrap t-small" style={{ gap: 8 }}><Icon name="check" size={16} className="success" />{s}</li>
            ))}
          </ul>
          <div><Button to="/valuation" icon="calc">{tr('ابدأ التقييم', 'Start valuation')}</Button></div>
        </div>
        <div className="card card-inverse card-lg stack">
          <span className="icon-box dark"><Icon name="chat" size={22} /></span>
          <h2 className="t-h3">{tr('المستشار الاستثماري', 'Investment advisor')}</h2>
          <p className="muted">{tr('محادثة تشرح التقييمات وتحسب العائد الإجمالي وفق افتراضات معلنة. لا ضمان للربح ولا نصيحة قطعية.', 'A conversation that explains valuations and calculates gross yield with stated assumptions. No profit guarantee, no definitive advice.')}</p>
          <div className="chips">
            {[tr('قارن أسعار منطقتين', 'Compare two districts'), tr('احسب العائد الإيجاري', 'Calculate rental yield'), tr('اقترح عقارات ضمن ميزانيتي', 'Suggest listings within my budget')].map((s) => (
              <Link key={s} to={`/assistant?q=${encodeURIComponent(s)}`} className="hero-chip">{s}</Link>
            ))}
          </div>
          <div><Button to="/assistant" icon="chat">{tr('اسأل المستشار', 'Ask the advisor')}</Button></div>
        </div>
      </section>

      <footer className="footer">
        <span>© 2026 {t('brand')} — {tr('مشروع تخرج، الجامعة العربية الدولية', 'Graduation project, Arab International University')}</span>
        <nav aria-label={tr('روابط المنصة', 'Platform links')}>
          <Link to="/valuation">{tr('منهجية التقييم', 'Valuation method')}</Link>
          <Link to="/currency">{tr('أسعار الصرف', 'Exchange rates')}</Link>
          <a href="#main">{tr('الخصوصية', 'Privacy')}</a>
        </nav>
        <span className="t-caption">{tr('صور Unsplash توضيحية', 'Illustrative Unsplash photos')}</span>
      </footer>
    </div>
  )
}
