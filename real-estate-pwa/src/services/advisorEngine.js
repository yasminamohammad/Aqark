/* Demo advisor — rule-based stand-in for the conversational AI service.
   Answers only from platform (demo) data, states assumptions, separates gross
   from net yield, and never promises profit. Replace reply() with a call to
   ENDPOINTS.assistant when the backend exists. */
import { DISTRICTS, PROPERTIES } from '../data/demo'
import { estimateForProperty, expectedRent, grossYield } from './valuationEngine'

const has = (s, words) => words.some((w) => s.includes(w))

function parseBudget(text) {
  const t = text.replace(/,/g, '')
  const m = t.match(/(\d+(?:\.\d+)?)\s*(مليار|billion|b\b|مليون|million|m\b)?/i)
  if (!m) return null
  let n = parseFloat(m[1])
  const unit = (m[2] || '').toLowerCase()
  if (/مليار|billion|^b$/.test(unit)) n *= 1e9
  else if (/مليون|million|^m$/.test(unit)) n *= 1e6
  else if (n < 10_000) n *= 1e6
  return n
}

export function reply(text, { property, fx, lang }) {
  const s = text.toLowerCase()
  const L = (ar, en) => (lang === 'en' ? en : ar)

  if (has(s, ['عائد', 'إيجار', 'ايجار', 'yield', 'rent', 'return'])) {
    const prop = property && property.listing === 'sale' ? property : PROPERTIES[0]
    const rent = expectedRent(prop)
    const y = grossYield(rent, prop.price)
    return {
      text: L(`بافتراض إيجار شهري متوقع ${rent.toLocaleString('en-US')} ل.س (من متوسط عقارات مشابهة في ${DISTRICTS[prop.district].ar} — بيانات تجريبية)، هذه حسابات تقريبية:`,
        `Assuming an expected monthly rent of ${rent.toLocaleString('en-US')} SYP (average of similar listings in ${DISTRICTS[prop.district].en} — demo data), here is a rough calculation:`),
      card: { kind: 'yield', price: prop.price, rent, annual: rent * 12, gross: y, propertyId: prop.id },
      followUp: L('هذا تقدير استرشادي وليس ضماناً للربح أو نصيحة استثمارية قطعية. هل تريد مقارنة العائد مع منطقة أخرى؟',
        'This is an indicative estimate, not a profit guarantee or definitive investment advice. Compare with another district?'),
    }
  }
  if (has(s, ['قارن', 'مقارنة', 'compare', 'vs'])) {
    const keys = Object.keys(DISTRICTS).filter((k) => s.includes(DISTRICTS[k].ar) || s.includes(DISTRICTS[k].en.toLowerCase()))
    const [a, b] = keys.length >= 2 ? keys : ['mezzeh', 'kafarsouseh']
    return {
      text: L('مقارنة تقريبية بين المنطقتين (بيانات تجريبية):', 'Rough comparison between the two districts (demo data):'),
      card: { kind: 'compare', rows: [a, b].map((k) => ({ key: k, ppsqm: DISTRICTS[k].pricePerSqm, yield: DISTRICTS[k].rentYield * 100 })) },
      followUp: L('الفرق في سعر المتر لا يعني تلقائياً أن إحداهما فرصة أفضل؛ راجع حالة البناء والخدمات والطلب.', 'A lower price per m² does not automatically mean a better opportunity; check building condition, services and demand.'),
    }
  }
  if (has(s, ['ميزاني', 'اقترح', 'budget', 'suggest', 'ضمن'])) {
    const budget = parseBudget(s) || 1e9
    const list = PROPERTIES.filter((p) => p.listing === 'sale' && p.status !== 'sold' && p.price <= budget).sort((x, y) => y.price - x.price).slice(0, 3)
    return {
      text: list.length
        ? L(`وجدت ${list.length} خيارات منشورة ضمن ميزانية ${(budget / 1e6).toLocaleString('en-US')} مليون ل.س:`, `I found ${list.length} published options within ${(budget / 1e6).toLocaleString('en-US')}M SYP:`)
        : L('لم أجد عقارات منشورة ضمن هذه الميزانية في البيانات الحالية.', 'No published listings fit this budget in the current data.'),
      card: list.length ? { kind: 'list', ids: list.map((p) => p.id) } : null,
      followUp: L('هذه ترشيحات من بيانات المنصة التجريبية وليست توصية شراء.', 'These come from the platform demo data and are not a buy recommendation.'),
    }
  }
  if (has(s, ['فرق', 'قيّم', 'قيم', 'تقييم', 'سعر', 'value', 'valuation', 'price', 'difference'])) {
    const prop = property || PROPERTIES[0]
    const est = estimateForProperty(prop, fx)
    const pos = est.diff ? est.diff.position : 'within'
    const posTxt = { above: L('أعلى من التقدير', 'above the estimate'), below: L('أقل من التقدير', 'below the estimate'), within: L('ضمن النطاق التقديري', 'within the estimated range') }[pos]
    return {
      text: L(`السعر المعروض ${posTxt}. النطاق المتوقع وفق النموذج التجريبي:`, `The listed price is ${posTxt}. Expected range from the demo model:`),
      card: { kind: 'valuation', low: est.low, high: est.high, offered: est.offered, pct: est.diff ? est.diff.pct : 0, listing: est.listing },
      followUp: L('الفرق لا يعني صفقة مضمونة؛ قد يعكس حالة العقار أو تفاصيل غير موجودة في الإعلان.', 'A difference is not a guaranteed deal; it may reflect condition or details missing from the listing.'),
    }
  }
  return {
    text: L('أستطيع: تقييم عقار، مقارنة منطقتين، حساب العائد الإيجاري، تحليل فرق السعر، أو اقتراح عقارات ضمن ميزانيتك. بماذا أبدأ؟',
      'I can value a property, compare two districts, calculate rental yield, analyse a price gap, or suggest listings within your budget. Where should we start?'),
  }
}
