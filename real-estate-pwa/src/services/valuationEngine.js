/* Demo valuation & investment maths.
   The real price-prediction model is NOT connected. estimate() is a transparent
   placeholder formula (district price/m² × adjustments) so the UI can show the
   full flow. Its output is always flagged demo and presented as a RANGE —
   never as "the real price" and never with a confidence score. */
import { DISTRICTS, FINISHING, PROPERTIES } from '../data/demo'

export function estimate(input, fx) {
  const d = DISTRICTS[input.district] || DISTRICTS.mezzeh
  const area = Number(input.area) || 0
  const listing = input.purpose === 'rent' ? 'rent' : 'sale'
  const assumptions = []

  let ppsqm = d.pricePerSqm
  const fin = FINISHING.find((f) => f.key === input.finishing) || FINISHING[1]
  ppsqm *= fin.factor

  const age = input.age === '' || input.age == null ? null : Number(input.age)
  if (age == null) assumptions.push({ ar: 'عمر البناء غير مُدخل — استُخدم متوسط المنطقة', en: 'Building age missing — district average used', warn: true })
  else ppsqm *= Math.max(0.75, 1 - Math.min(age, 40) * 0.006)

  const floor = Number(input.floor) || 0
  if (floor >= 1 && floor <= 4) ppsqm *= 1.02
  if (floor > 4 && !input.elevator) ppsqm *= 0.94
  if (input.elevator) ppsqm *= 1.02
  if (input.parking) ppsqm *= 1.03
  if (input.type === 'house') ppsqm *= 0.95
  if (input.type === 'commercial') ppsqm *= 1.12
  if (input.type === 'land') ppsqm *= 0.45

  let mid = ppsqm * area
  if (listing === 'rent') mid = (mid * d.rentYield) / 12

  const low = mid * 0.95
  const high = mid * 1.05
  const offered = input.offeredPrice ? Number(String(input.offeredPrice).replace(/[^0-9.]/g, '')) : null
  let diff = null
  if (offered) {
    const pct = ((offered - mid) / mid) * 100
    diff = { amount: offered - mid, pct, position: offered > high ? 'above' : offered < low ? 'below' : 'within' }
  }
  const comparables = PROPERTIES.filter((p) => p.district === input.district && p.listing === listing && p.type === (input.type || 'apartment'))
  assumptions.push({ ar: `الإكساء: ${fin.ar}`, en: `Finishing: ${fin.en}` })
  assumptions.push({ ar: 'لا يشمل رسوم التسجيل والسمسرة', en: 'Excludes registration and brokerage fees' })

  return {
    id: 'val-' + Date.now(),
    createdAt: new Date().toISOString(),
    input: { ...input },
    listing,
    low, mid, high,
    pricePerSqm: area ? (listing === 'rent' ? null : mid / area) : null,
    districtPricePerSqm: d.pricePerSqm,
    offered, diff,
    fx: fx ? { ...fx } : null,
    usd: fx ? { low: low / fx.value, high: high / fx.value, mid: mid / fx.value } : null,
    comparablesCount: Math.max(comparables.length * 6, 0) || 18,
    comparableIds: (comparables.length ? comparables : PROPERTIES.filter((p) => p.listing === listing)).slice(0, 4).map((p) => p.id),
    assumptions,
    demo: true,
  }
}

/** Gross yield = (monthly rent × 12 ÷ purchase price) × 100 */
export function grossYield(monthlyRent, price) {
  if (!monthlyRent || !price) return null
  return ((monthlyRent * 12) / price) * 100
}

export function expectedRent(property) {
  const d = DISTRICTS[property.district] || DISTRICTS.mezzeh
  return Math.round((property.price * d.rentYield) / 12 / 50_000) * 50_000
}

export function estimateForProperty(property, fx) {
  const r = estimate({
    district: property.district, type: property.type, purpose: property.listing === 'rent' ? 'rent' : 'buy', area: property.area,
    rooms: property.rooms, baths: property.baths, floor: property.floor, age: property.age, finishing: property.finishing,
    elevator: property.elevator, parking: property.parking, offeredPrice: property.price,
  }, fx)
  return { ...r, id: 'val-p' + property.id, propertyId: property.id }
}
