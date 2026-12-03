import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '../../components/ui/Icon'
import Button from '../../components/ui/Button'
import { DemoTag } from '../../components/ui/Badge'
import { KV } from '../../components/ui/Data'
import { Note } from '../../components/ui/Feedback'
import PropertyImage from '../../components/property/PropertyImage'
import { PropertyListItem } from '../../components/property/PropertyCard'
import { Link, useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useAuth } from '../../context/AuthContext'
import { useFx, useUserData } from '../../context/AppDataContext'
import { PROPERTIES, DISTRICTS } from '../../data/demo'
import { reply } from '../../services/advisorEngine'
import { estimateForProperty } from '../../services/valuationEngine'

function FinancialCard({ card }) {
  const { tr, num, compact, t, lang } = useI18n()
  if (card.kind === 'yield') {
    return (
      <div className="fin-card">
        <div className="row-between"><strong className="card-title">{tr('حساب العائد الإجمالي', 'Gross yield calculation')}</strong><DemoTag /></div>
        <KV label={tr('سعر الشراء', 'Purchase price')} value={<span className="t-num">{num(card.price)} {t('syp')}</span>} />
        <KV label={tr('الإيجار الشهري المتوقع', 'Expected monthly rent')} value={<span className="t-num">{num(card.rent)} {t('syp')}</span>} />
        <KV label={tr('الدخل السنوي', 'Annual income')} value={<span className="t-num">{num(card.annual)} {t('syp')}</span>} />
        <hr className="divider" />
        <KV label={tr('العائد الإجمالي = (الإيجار × 12 ÷ السعر) × 100', 'Gross yield = (rent × 12 ÷ price) × 100')} value={<span className="t-num">{num(card.gross, { maximumFractionDigits: 2 })}%</span>} strong />
        <div className="assumptions">
          <strong className="heading">{tr('الافتراضات والمصاريف المستثناة', 'Assumptions & excluded costs')}</strong><br />
          {tr('العائد الصافي يحتاج: الصيانة، فترات الشغور، الضرائب والرسوم، إدارة العقار. لم تُحتسب هنا.', 'Net yield needs maintenance, vacancy periods, taxes and fees, and management costs. Not included here.')}
        </div>
      </div>
    )
  }
  if (card.kind === 'compare') {
    return (
      <div className="fin-card">
        <div className="row-between"><strong className="card-title">{tr('مقارنة منطقتين', 'District comparison')}</strong><DemoTag /></div>
        {card.rows.map((r) => (
          <div key={r.key} className="stack-8" style={{ gap: 4 }}>
            <strong className="heading">{DISTRICTS[r.key][lang]}</strong>
            <KV label={tr('متوسط سعر المتر', 'Avg. price / m²')} value={<span className="t-num">{num(r.ppsqm)} {t('syp')}</span>} />
            <KV label={tr('عائد إيجاري إجمالي تقريبي', 'Approx. gross rental yield')} value={<span className="t-num">{num(r.yield, { maximumFractionDigits: 1 })}%</span>} />
          </div>
        ))}
      </div>
    )
  }
  if (card.kind === 'valuation') {
    return (
      <div className="fin-card">
        <div className="row-between"><strong className="card-title">{tr('ملخص التقييم', 'Valuation summary')}</strong><DemoTag /></div>
        <KV label={tr('النطاق المتوقع', 'Expected range')} value={<span className="t-num">{compact(card.low)} – {compact(card.high)} {t('syp')}</span>} />
        {card.offered && <KV label={tr('السعر المعروض', 'Listed price')} value={<span className="t-num">{num(card.offered)} {t('syp')}</span>} />}
        <KV label={tr('الفرق عن الوسط', 'Gap vs. midpoint')} value={<span className="t-num">{num(card.pct, { maximumFractionDigits: 1 })}%</span>} />
      </div>
    )
  }
  if (card.kind === 'list') {
    return (
      <div className="fin-card">
        {card.ids.map((id, i) => { const p = PROPERTIES.find((x) => x.id === id); return p ? <PropertyListItem key={id} property={p} index={i} /> : null })}
      </div>
    )
  }
  return null
}

export default function AssistantPage() {
  const { tr, lang, num, compact, date, t } = useI18n()
  const { query, navigate } = useRouter()
  const { isAuthenticated } = useAuth()
  const { rate } = useFx()
  const data = useUserData()
  const [propertyId, setPropertyId] = useState(query.property || null)
  const property = PROPERTIES.find((p) => p.id === propertyId) || null
  const est = useMemo(() => (property ? estimateForProperty(property, rate) : null), [property, rate])
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const endRef = useRef(null)
  const convId = useRef('conv-' + Date.now())
  const limitReached = !isAuthenticated && data.guestMessages >= data.guestLimit

  const send = (msg) => {
    const m = (msg ?? text).trim()
    if (!m || limitReached) return
    if (!isAuthenticated) data.countGuestMessage()
    const now = new Date().toISOString()
    const r = reply(m, { property, fx: rate, lang })
    const next = [...messages, { role: 'user', text: m, at: now }, { role: 'assistant', ...r, at: now }]
    setMessages(next)
    setText('')
    if (data.canPersist) data.saveConversation({ id: convId.current, title: { ar: next[0].text, en: next[0].text }, propertyId, updatedAt: now, messages: next })
  }

  // prefilled question from other pages (?q=)
  const sentInitial = useRef(false)
  useEffect(() => {
    if (query.q && !sentInitial.current) { sentInitial.current = true; send(query.q) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.q])
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }) }, [messages])

  const starters = [tr('قيّم لي عقاراً', 'Value a property for me'), tr('قارن أسعار المزة وكفرسوسة', 'Compare Mezzeh and Kafr Sousa'), tr('احسب العائد الإيجاري', 'Calculate rental yield'), tr('حلل فرق السعر', 'Analyse the price gap'), tr('اقترح عقارات ضمن ميزانيتي 1 مليار', 'Suggest listings within 1 billion')]

  return (
    <div className="chat-layout">
      <section className="chat-panel" aria-label={t('nav.assistant')}>
        {property && (
          <div className="chat-context">
            <span className="thumb"><PropertyImage src={property.photos[0]} alt="" /></span>
            <span className="grow stack-8" style={{ gap: 0 }}>
              <span className="t-caption accent">{tr('يناقش المستشار هذا العقار', 'The advisor is discussing this property')}</span>
              <Link to={`/properties/${property.id}`} className="t-label heading">{property.title[lang]} · {compact(property.price)} {t('syp')}</Link>
            </span>
            <button type="button" className="icon-btn" style={{ border: 0, background: 'transparent' }} aria-label={tr('إزالة سياق العقار', 'Remove property context')} onClick={() => { setPropertyId(null); navigate('/assistant', { replace: true }) }}><Icon name="x" size={16} /></button>
          </div>
        )}
        <div className="chips">{starters.map((s) => <button key={s} type="button" className="chip" onClick={() => send(s)} disabled={limitReached}>{s}</button>)}</div>
        <div className="messages" aria-live="polite">
          {messages.length === 0 && (
            <div className="state" style={{ border: 0 }}>
              <span className="state-icon"><Icon name="chat" size={26} /></span>
              <h2 className="t-h4 heading">{tr('اسأل عن عقار أو منطقة أو ميزانية', 'Ask about a property, district or budget')}</h2>
              <p>{tr('أجيب من بيانات المنصة المتاحة وأوضح الافتراضات. لا أقدّم ضماناً للربح.', 'I answer from available platform data and state assumptions. No profit guarantees.')}</p>
            </div>
          )}
          {messages.map((m, i) => m.role === 'user' ? (
            <div key={i} className="msg msg-user">{m.text}<small>{tr('أنت', 'You')} · <span className="t-num">{date(m.at, true).slice(-5)}</span></small></div>
          ) : (
            <div key={i} className="stack-8" style={{ alignItems: 'stretch' }}>
              <div className="msg msg-assistant">{m.text}<small>{tr('المستشار', 'Advisor')} · <span className="t-num">{date(m.at, true).slice(-5)}</span></small></div>
              {m.card && <FinancialCard card={m.card} />}
              {m.followUp && <div className="msg msg-assistant">{m.followUp}</div>}
            </div>
          ))}
          <div ref={endRef} />
        </div>
        {limitReached ? (
          <Note tone="warn">{tr('وصلت إلى حد الرسائل التجريبية للزائر (3). سجّل الدخول للمتابعة وحفظ محادثاتك.', 'You reached the guest trial limit (3 messages). Sign in to continue and save conversations.')} <Button size="sm" to="/login">{tr('تسجيل الدخول', 'Sign in')}</Button></Note>
        ) : (
          <form className="composer" onSubmit={(e) => { e.preventDefault(); send() }}>
            <button type="button" className="icon-btn" aria-label={tr('إرفاق صورة (بحث بصري)', 'Attach image (visual search)')} title={tr('إرفاق صورة (بحث بصري)', 'Attach image (visual search)')} onClick={() => navigate('/visual-search')}><Icon name="plus" size={18} /></button>
            <label htmlFor="chat-input" className="sr-only">{tr('اكتب سؤالك', 'Type your question')}</label>
            <input id="chat-input" value={text} onChange={(e) => setText(e.target.value)} placeholder={tr('اكتب سؤالك عن العقار أو السوق…', 'Ask about the property or the market…')} autoComplete="off" />
            <button type="submit" className="icon-btn send" aria-label={tr('إرسال', 'Send')}><Icon name="send" size={18} /></button>
          </form>
        )}
        <p className="t-caption muted center">
          {tr('المستشار يعتمد على بيانات المنصة المتاحة وقد يخطئ. لا يقدّم ضماناً للربح.', 'The advisor relies on available platform data and can be wrong. It does not guarantee profit.')}
          {!isAuthenticated && ` · ${tr('رسائل الزائر', 'Guest messages')}: ${data.guestMessages}/${data.guestLimit}`}
        </p>
      </section>

      <aside className="stack" aria-label={tr('سياق التحليل', 'Analysis context')}>
        <div className="card stack-8">
          <h2 className="card-title">{tr('سياق التحليل', 'Analysis context')}</h2>
          {property ? <>
            <div style={{ height: 140, borderRadius: 10, overflow: 'hidden' }}><PropertyImage src={property.photos[0]} alt="" /></div>
            <strong className="heading">{property.title[lang]}</strong>
            <KV label={tr('السعر المعروض', 'Listed price')} value={<span className="t-num">{compact(property.price)} {t('syp')}</span>} />
            <KV label={tr('النطاق التقديري', 'Estimated range')} value={<span className="t-num">{compact(est.low)} – {compact(est.high)}</span>} />
          </> : <>
            <p className="t-small muted">{tr('لا يوجد عقار محدد. اختر عقاراً لربط المحادثة به:', 'No property selected. Pick one to attach to the chat:')}</p>
            <select className="select" value="" onChange={(e) => setPropertyId(e.target.value)} aria-label={tr('اختر عقاراً', 'Choose a property')}>
              <option value="">{tr('اختر عقاراً…', 'Choose a property…')}</option>
              {PROPERTIES.filter((p) => p.status !== 'sold').map((p) => <option key={p.id} value={p.id}>{p.title[lang]}</option>)}
            </select>
          </>}
        </div>
        <div className="card stack-8">
          <h2 className="card-title">{tr('سعر الصرف', 'Exchange rate')}</h2>
          {rate ? <>
            <KV label={tr('القيمة', 'Value')} value={<span className="t-num">1 {rate.base} = {num(rate.value)} {t('syp')}</span>} />
            <KV label={tr('المصدر', 'Source')} value={rate.source[lang]} />
            <KV label={tr('التحديث', 'Updated')} value={<span className="t-num">{date(rate.updatedAt, true)}</span>} />
          </> : <p className="t-small muted">{t('fxUnavailable')}</p>}
        </div>
        <div className="card stack-8">
          <h2 className="card-title">{tr('الافتراضات', 'Assumptions')}</h2>
          <span className="row row-nowrap t-small" style={{ gap: 8, alignItems: 'flex-start' }}><Icon name="info" size={16} className="muted" />{tr('الإيجار المتوقع من متوسط عائد المنطقة (تجريبي)', 'Expected rent from district average yield (demo)')}</span>
          <span className="row row-nowrap t-small" style={{ gap: 8, alignItems: 'flex-start' }}><Icon name="info" size={16} className="muted" />{tr('عائد إجمالي فقط — الصافي يحتاج المصاريف', 'Gross yield only — net needs expenses')}</span>
        </div>
      </aside>
    </div>
  )
}
