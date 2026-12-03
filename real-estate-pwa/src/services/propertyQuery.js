/* Client-side filtering for the demo list. With a backend, send the same
   filter object as query params to ENDPOINTS.properties. */
import { DISTRICTS } from '../data/demo'

export const DEFAULT_FILTERS = {
  city: '', districts: [], listing: 'all', type: '', priceMin: '', priceMax: '', areaMin: '', areaMax: '',
  rooms: '', status: '', elevator: false, parking: false, balcony: false, finishing: '',
}

/** Very small natural-language parser for queries like "شقة 3 غرف في المزة 120 متر" */
export function parseQuery(q) {
  const s = (q || '').toLowerCase()
  const f = {}
  const rooms = s.match(/(\d+)\s*(غرف|غرفة|bed|bedroom|rooms?)/)
  if (rooms) f.rooms = rooms[1]
  const area = s.match(/(\d{2,4})\s*(متر|م²|m2|m²|sqm)/)
  if (area) { f.areaMin = String(Math.round(Number(area[1]) * 0.85)); f.areaMax = String(Math.round(Number(area[1]) * 1.15)) }
  if (/إيجار|ايجار|استئجار|rent/.test(s)) f.listing = 'rent'
  else if (/شراء|للبيع|بيع|buy|sale/.test(s)) f.listing = 'sale'
  if (/شقة|apartment|flat/.test(s)) f.type = 'apartment'
  else if (/منزل|بيت|house/.test(s)) f.type = 'house'
  else if (/مكتب|تجاري|محل|office|commercial|shop/.test(s)) f.type = 'commercial'
  else if (/أرض|ارض|land|plot/.test(s)) f.type = 'land'
  const ds = Object.keys(DISTRICTS).filter((k) => s.includes(DISTRICTS[k].ar) || s.includes(DISTRICTS[k].en.toLowerCase()))
  if (ds.length) f.districts = ds
  return f
}

export function applyFilters(list, f, sort = 'newest') {
  let out = list.filter((p) => {
    if (f.city && p.city !== f.city) return false
    if (f.districts?.length && !f.districts.includes(p.district)) return false
    if (f.listing && f.listing !== 'all' && p.listing !== f.listing) return false
    if (f.type && p.type !== f.type) return false
    if (f.priceMin && p.price < Number(f.priceMin)) return false
    if (f.priceMax && p.price > Number(f.priceMax)) return false
    if (f.areaMin && p.area < Number(f.areaMin)) return false
    if (f.areaMax && p.area > Number(f.areaMax)) return false
    if (f.rooms) { const r = Number(f.rooms); if (r >= 4 ? p.rooms < 4 : p.rooms !== r) return false }
    if (f.status && p.status !== f.status) return false
    if (f.elevator && !p.elevator) return false
    if (f.parking && !p.parking) return false
    if (f.balcony && !p.balcony) return false
    if (f.finishing && p.finishing !== f.finishing) return false
    return true
  })
  const by = {
    newest: (a, b) => b.observedAt.localeCompare(a.observedAt) || b.id.localeCompare(a.id),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    area: (a, b) => b.area - a.area,
  }[sort]
  if (by) out = [...out].sort(by)
  return out
}
