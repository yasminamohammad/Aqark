/* =====================================================================
   DEMO DATA — clearly illustrative. Every screen that renders these values
   shows a "بيانات تجريبية / Demo data" tag. Replace via src/services/api.js
   when the backend endpoints exist. No real exchange rate, listing source or
   market claim is represented here.
   ===================================================================== */
import { PHOTOS } from './photos'

export const DEMO = true

export const DISTRICTS = {
  mezzeh: { ar: 'المزة', en: 'Mezzeh', pricePerSqm: 8_400_000, rentYield: 0.043, center: [22, 30] },
  kafarsouseh: { ar: 'كفرسوسة', en: 'Kafr Sousa', pricePerSqm: 7_600_000, rentYield: 0.046, center: [48, 52] },
  abuRummaneh: { ar: 'أبو رمانة', en: 'Abu Rummaneh', pricePerSqm: 11_200_000, rentYield: 0.038, center: [76, 26] },
  malki: { ar: 'المالكي', en: 'Al-Malki', pricePerSqm: 10_500_000, rentYield: 0.039, center: [80, 72] },
  baramkeh: { ar: 'البرامكة', en: 'Baramkeh', pricePerSqm: 6_900_000, rentYield: 0.05, center: [44, 82] },
  jaramana: { ar: 'جرمانا', en: 'Jaramana', pricePerSqm: 4_200_000, rentYield: 0.055, center: [16, 76] },
}

export const CITIES = [
  { key: 'damascus', ar: 'دمشق', en: 'Damascus' },
  { key: 'rif', ar: 'ريف دمشق', en: 'Rif Dimashq' },
]

export const PROPERTY_TYPES = [
  { key: 'apartment', ar: 'شقة', en: 'Apartment' },
  { key: 'house', ar: 'منزل', en: 'House' },
  { key: 'commercial', ar: 'تجاري', en: 'Commercial' },
  { key: 'land', ar: 'أرض', en: 'Land' },
]

export const FINISHING = [
  { key: 'excellent', ar: 'ممتاز', en: 'Excellent', factor: 1.08 },
  { key: 'good', ar: 'جيد', en: 'Good', factor: 1 },
  { key: 'needsWork', ar: 'يحتاج ترميم', en: 'Needs renovation', factor: 0.86 },
]

const p = (o) => ({ city: 'damascus', currency: 'SYP', source: 'demoSource1', observedAt: '2026-11-20T06:12:00', updatedAt: '2026-11-26T09:00:00', elevator: true, parking: false, balcony: true, ...o })

export const PROPERTIES = [
  p({ id: '10482', type: 'apartment', listing: 'sale', status: 'available', price: 1_250_000_000, district: 'mezzeh', area: 140, rooms: 3, baths: 2, floor: 3, age: 8, finishing: 'excellent', view: { ar: 'مفتوحة', en: 'Open' }, parking: true, pos: [20, 22],
    title: { ar: 'شقة 3 غرف بإطلالة مفتوحة', en: '3-bedroom apartment, open view' },
    desc: { ar: 'شقة في الطابق الثالث ضمن بناء حديث، إطلالة مفتوحة وتهوية جيدة، قريبة من الخدمات والمواصلات.', en: 'Third-floor apartment in a modern building with an open view and good ventilation, close to services and transport.' },
    photos: [PHOTOS.living1, PHOTOS.kitchen1, PHOTOS.bedroom1, PHOTOS.balcony1, PHOTOS.exterior1] }),
  p({ id: '10483', type: 'apartment', listing: 'rent', status: 'available', price: 4_500_000, district: 'kafarsouseh', area: 95, rooms: 2, baths: 1, floor: 2, age: 12, finishing: 'good', view: { ar: 'داخلية', en: 'Inner' }, pos: [50, 36], source: 'demoSource2',
    title: { ar: 'شقة مفروشة قرب الجامعة', en: 'Furnished flat near the university' },
    desc: { ar: 'شقة مفروشة بالكامل مناسبة للطلاب أو العائلات الصغيرة.', en: 'Fully furnished flat suitable for students or small families.' },
    photos: [PHOTOS.living2, PHOTOS.bedroom2, PHOTOS.kitchen2] }),
  p({ id: '10484', type: 'apartment', listing: 'sale', status: 'uncertain', price: 2_100_000_000, district: 'abuRummaneh', area: 185, rooms: 4, baths: 3, floor: 4, age: 5, finishing: 'excellent', view: { ar: 'على حديقة', en: 'Garden view' }, parking: true, pos: [80, 20],
    title: { ar: 'شقة فاخرة طابق رابع', en: 'Premium 4th-floor apartment' },
    desc: { ar: 'شقة واسعة بتشطيب فاخر في حي هادئ. حالة الإعلان غير مؤكدة من المصدر.', en: 'Spacious, high-end finish in a quiet street. Listing status unconfirmed by source.' },
    photos: [PHOTOS.modern1, PHOTOS.modern3, PHOTOS.bedroom1] }),
  p({ id: '10485', type: 'commercial', listing: 'rent', status: 'available', price: 7_000_000, district: 'mezzeh', area: 120, rooms: 3, baths: 1, floor: 1, age: 15, finishing: 'good', view: { ar: 'على الشارع', en: 'Street-facing' }, pos: [62, 74], balcony: false, source: 'demoSource3',
    title: { ar: 'مكتب تجاري مجهّز', en: 'Furnished office space' },
    desc: { ar: 'مكتب بثلاث غرف وصالة استقبال على شارع رئيسي.', en: 'Three-room office with a reception area on a main road.' },
    photos: [PHOTOS.office1, PHOTOS.building1] }),
  p({ id: '10486', type: 'house', listing: 'sale', status: 'available', price: 1_600_000_000, district: 'malki', area: 210, rooms: 5, baths: 3, floor: 0, age: 40, finishing: 'good', view: { ar: 'فناء داخلي', en: 'Courtyard' }, pos: [86, 52], elevator: false,
    title: { ar: 'منزل عربي مع فناء', en: 'Traditional house with courtyard' },
    desc: { ar: 'منزل عربي تقليدي بفناء داخلي، يحتاج بعض التحديثات.', en: 'Traditional Damascene house with an inner courtyard; needs some updates.' },
    photos: [PHOTOS.exterior2, PHOTOS.living3, PHOTOS.kitchen1] }),
  p({ id: '10487', type: 'apartment', listing: 'sale', status: 'sold', price: 950_000_000, district: 'kafarsouseh', area: 110, rooms: 3, baths: 1, floor: 0, age: 18, finishing: 'good', view: { ar: 'حديقة خاصة', en: 'Private garden' }, pos: [32, 70], elevator: false,
    title: { ar: 'شقة طابق أرضي مع حديقة', en: 'Ground-floor flat with garden' },
    desc: { ar: 'شقة أرضية مع حديقة صغيرة خاصة.', en: 'Ground-floor flat with a small private garden.' },
    photos: [PHOTOS.exterior3, PHOTOS.living2] }),
  p({ id: '10488', type: 'apartment', listing: 'sale', status: 'available', price: 780_000_000, district: 'baramkeh', area: 105, rooms: 2, baths: 1, floor: 5, age: 22, finishing: 'needsWork', view: { ar: 'مدينة', en: 'City' }, pos: [44, 84],
    title: { ar: 'شقة قابلة للترميم وسط المدينة', en: 'Central flat, renovation potential' },
    desc: { ar: 'موقع مركزي وسعر مناسب، تحتاج إلى ترميم.', en: 'Central location and fair price; needs renovation.' },
    photos: [PHOTOS.living3, PHOTOS.building1] }),
  p({ id: '10489', type: 'apartment', listing: 'rent', status: 'rented', price: 6_200_000, district: 'abuRummaneh', area: 150, rooms: 3, baths: 2, floor: 2, age: 9, finishing: 'excellent', view: { ar: 'شارع هادئ', en: 'Quiet street' }, pos: [70, 34],
    title: { ar: 'شقة للإيجار بتشطيب حديث', en: 'Modern apartment for rent' },
    desc: { ar: 'شقة مؤجرة حالياً — تُعرض للمقارنة فقط.', en: 'Currently rented — shown for comparison only.' },
    photos: [PHOTOS.modern2, PHOTOS.kitchen2] }),
  p({ id: '10490', type: 'apartment', listing: 'sale', status: 'available', price: 520_000_000, district: 'jaramana', city: 'rif', area: 115, rooms: 3, baths: 1, floor: 3, age: 10, finishing: 'good', view: { ar: 'مفتوحة', en: 'Open' }, pos: [14, 66],
    title: { ar: 'شقة عائلية في جرمانا', en: 'Family apartment in Jaramana' },
    desc: { ar: 'خيار اقتصادي مناسب للعائلات.', en: 'Budget-friendly family option.' },
    photos: [PHOTOS.living2, PHOTOS.bedroom2] }),
  p({ id: '10491', type: 'apartment', listing: 'rent', status: 'available', price: 3_200_000, district: 'mezzeh', area: 85, rooms: 2, baths: 1, floor: 6, age: 14, finishing: 'good', view: { ar: 'جبلية', en: 'Mountain view' }, pos: [28, 40],
    title: { ar: 'شقة صغيرة بإطلالة جبلية', en: 'Compact flat, mountain view' },
    desc: { ar: 'شقة صغيرة مرتبة مناسبة لشخصين.', en: 'Neat compact flat suitable for two.' },
    photos: [PHOTOS.bedroom1, PHOTOS.balcony1] }),
  p({ id: '10492', type: 'land', listing: 'sale', status: 'uncertain', price: 400_000_000, district: 'jaramana', city: 'rif', area: 300, rooms: 0, baths: 0, floor: 0, age: 0, finishing: 'good', view: { ar: '—', en: '—' }, pos: [10, 86], elevator: false, balcony: false,
    title: { ar: 'أرض سكنية منظمة', en: 'Zoned residential plot' },
    desc: { ar: 'أرض ضمن مخطط تنظيمي — يجب التحقق من الوثائق.', en: 'Plot within a zoning plan — documents must be verified.' },
    photos: [PHOTOS.exterior1] }),
  p({ id: '10493', type: 'apartment', listing: 'sale', status: 'available', price: 1_420_000_000, district: 'malki', area: 135, rooms: 3, baths: 2, floor: 2, age: 11, finishing: 'excellent', view: { ar: 'على حديقة', en: 'Garden view' }, parking: true, pos: [74, 80],
    title: { ar: 'شقة هادئة قرب الحديقة', en: 'Quiet apartment near the park' },
    desc: { ar: 'شقة مشمسة في شارع هادئ قرب الحديقة.', en: 'Sunny apartment on a quiet street near the park.' },
    photos: [PHOTOS.modern3, PHOTOS.living1] }),
]

export const SOURCES = {
  demoSource1: { ar: 'مصدر #1 · موقع إعلانات (تجريبي)', en: 'Source #1 · listings site (demo)' },
  demoSource2: { ar: 'مصدر #2 · مجموعات تواصل (تجريبي)', en: 'Source #2 · social groups (demo)' },
  demoSource3: { ar: 'مصدر #3 · موقع وسيط (تجريبي)', en: 'Source #3 · broker site (demo)' },
}

/* Exchange rate — demo value, NOT a real market rate. Set to null to see the
   "unavailable" state everywhere. */
export const FX_CURRENT = { base: 'USD', quote: 'SYP', value: 13_000, source: { ar: 'مصدر تجريبي', en: 'Demo source' }, updatedAt: '2026-11-27T18:00:00' }
export const FX_HISTORY = [
  { at: '2026-11-27T18:00:00', base: 'USD', value: 13_000, source: 'demo', by: 'auto' },
  { at: '2026-11-26T18:00:00', base: 'USD', value: 13_000, source: 'demo', by: 'auto' },
  { at: '2026-11-25T18:00:00', base: 'USD', value: 12_950, source: 'demo', by: 'admin' },
  { at: '2026-11-24T18:00:00', base: 'USD', value: 12_900, source: 'demo', by: 'auto' },
  { at: '2026-11-23T18:00:00', base: 'EUR', value: 14_050, source: 'demo', by: 'auto' },
]
export const FX_TREND = [12.4, 12.6, 12.5, 12.9, 13.1, 12.8, 13.0, 13.0]

export const PRICE_TREND = { mezzeh: [7.1, 7.4, 7.3, 7.9, 8.2, 8.0, 8.4, 8.6] }

/* Demo accounts. Role comes from the account record — never from the UI. */
export const DEMO_ACCOUNTS = [
  { id: 'u-1', name: 'ياسمين المحمد', email: 'user@aqaar.ai', password: 'demo1234', role: 'User', status: 'active', createdAt: '2026-10-01T10:00:00', lastLogin: '2026-11-27T17:40:00' },
  { id: 'a-1', name: 'مدير النظام', email: 'admin@aqaar.ai', password: 'admin1234', role: 'Admin', status: 'active', createdAt: '2026-09-01T10:00:00', lastLogin: '2026-11-27T18:01:00' },
]

export const ADMIN_USERS = [
  { id: 'u-1', name: 'ياسمين المحمد', email: 'y.m@example.com', role: 'User', status: 'active', createdAt: '2026-10-01', lastLogin: '2026-11-27T17:40:00', valuations: 5, conversations: 4 },
  { id: 'u-2', name: 'أحمد خليل', email: 'a.k@example.com', role: 'User', status: 'active', createdAt: '2026-10-14', lastLogin: '2026-11-26T09:12:00', valuations: 12, conversations: 7 },
  { id: 'u-3', name: 'ريم حداد', email: 'r.h@example.com', role: 'User', status: 'disabled', createdAt: '2026-10-20', lastLogin: '2026-11-02T11:05:00', valuations: 1, conversations: 0 },
  { id: 'a-1', name: 'مدير النظام', email: 'admin@aqaar.ai', role: 'Admin', status: 'active', createdAt: '2026-09-01', lastLogin: '2026-11-27T18:01:00', valuations: 0, conversations: 0 },
  { id: 'u-4', name: 'سامر يوسف', email: 's.y@example.com', role: 'User', status: 'active', createdAt: '2026-11-03', lastLogin: '2026-11-25T20:30:00', valuations: 3, conversations: 2 },
  { id: 'u-5', name: 'لين العلي', email: 'l.a@example.com', role: 'User', status: 'active', createdAt: '2026-11-10', lastLogin: '2026-11-24T14:00:00', valuations: 2, conversations: 1 },
]

export const ADMIN_RECORDS = [
  { id: 'PR-10482', title: { ar: 'شقة 3 غرف · المزة', en: '3-bed apartment · Mezzeh' }, source: 'demoSource1', observedAt: '2026-11-20', completeness: 92, processing: 'clean', status: 'published',
    raw: 'للبيع شقة بالمزة ٣ غرف وصالون، مساحة ١٤٠ متر، طابق ثالث، إكساء سوبر ديلوكس، السعر ١٢٥٠ مليون. (نص تجريبي)',
    extracted: { type: 'شقة', city: 'دمشق', district: 'المزة', area: '140', rooms: '3', price: '1,250,000,000', currency: 'ل.س', age: '' } },
  { id: 'PR-10483', title: { ar: 'منزل · المالكي', en: 'House · Al-Malki' }, source: 'demoSource2', observedAt: '2026-11-21', completeness: 64, processing: 'missing', status: 'pending',
    raw: 'للبيع بيت عربي بالمالكي ٥ غرف وصالون، مساحة ٢١٠ متر، سعر ١٦٠٠ مليون قابل للتفاوض. (نص تجريبي)',
    extracted: { type: 'منزل', city: 'دمشق', district: 'المالكي', area: '210', rooms: '5', price: '1,600,000,000', currency: 'ل.س', age: '' } },
  { id: 'PR-10484', title: { ar: 'مكتب · المزة', en: 'Office · Mezzeh' }, source: 'demoSource3', observedAt: '2026-11-22', completeness: 88, processing: 'clean', status: 'published', raw: 'مكتب للإيجار… (نص تجريبي)', extracted: { type: 'تجاري', city: 'دمشق', district: 'المزة', area: '120', rooms: '3', price: '7,000,000', currency: 'ل.س', age: '15' } },
  { id: 'PR-10485', title: { ar: 'أرض · ريف دمشق', en: 'Land · Rif Dimashq' }, source: 'demoSource1', observedAt: '2026-11-23', completeness: 41, processing: 'failed', status: 'rejected', raw: 'أرض للبيع… (نص تجريبي)', extracted: { type: 'أرض', city: 'ريف دمشق', district: '', area: '', rooms: '', price: '', currency: '', age: '' } },
  { id: 'PR-10486', title: { ar: 'شقة · كفرسوسة', en: 'Apartment · Kafr Sousa' }, source: 'demoSource2', observedAt: '2026-11-24', completeness: 79, processing: 'duplicate', status: 'pending', raw: 'شقة للبيع بكفرسوسة… (نص تجريبي)', extracted: { type: 'شقة', city: 'دمشق', district: 'كفرسوسة', area: '110', rooms: '3', price: '950,000,000', currency: 'ل.س', age: '18' } },
]

export const DATA_SOURCES = [
  { id: 's1', name: { ar: 'مصدر #1 · موقع إعلانات', en: 'Source #1 · listings site' }, kind: 'Web', status: 'active', lastRun: '2026-11-27T06:00:00', result: 'success', records: 212, schedule: { ar: 'يومي', en: 'Daily' } },
  { id: 's2', name: { ar: 'مصدر #2 · مجموعات تواصل', en: 'Source #2 · social groups' }, kind: 'Social', status: 'active', lastRun: '2026-11-27T06:10:00', result: 'partial', records: 148, schedule: { ar: 'يومي', en: 'Daily' } },
  { id: 's3', name: { ar: 'مصدر #3 · موقع وسيط', en: 'Source #3 · broker site' }, kind: 'Web', status: 'warning', lastRun: '2026-11-27T06:20:00', result: 'failed', records: 0, schedule: { ar: 'يومي', en: 'Daily' } },
  { id: 's4', name: { ar: 'مصدر #4 · أرشيف', en: 'Source #4 · archive' }, kind: 'File', status: 'paused', lastRun: '2026-11-01T00:00:00', result: 'none', records: null, schedule: { ar: 'يدوي', en: 'Manual' } },
]

export const PIPELINE_STAGES = [
  { key: 'collect', ar: 'الجمع', en: 'Collect', count: 412, ok: true },
  { key: 'extract', ar: 'الاستخراج', en: 'Extract', count: 398, ok: true },
  { key: 'clean', ar: 'التنظيف', en: 'Clean', count: 371, ok: false },
  { key: 'normalize', ar: 'التوحيد والعملة', en: 'Normalize & FX', count: 371, ok: true },
  { key: 'index', ar: 'الفهرسة', en: 'Index', count: 371, ok: true },
]
export const PIPELINE_RUNS = [
  { id: 'RUN-0927', start: '2026-11-27T06:00:00', minutes: 14, extracted: 412, processed: 371, errors: 41, status: 'warning' },
  { id: 'RUN-0926', start: '2026-11-26T06:00:00', minutes: 12, extracted: 388, processed: 380, errors: 8, status: 'success' },
  { id: 'RUN-0925', start: '2026-11-25T06:00:00', minutes: 15, extracted: 402, processed: 395, errors: 7, status: 'success' },
  { id: 'RUN-0924', start: '2026-11-24T06:00:00', minutes: 3, extracted: 0, processed: 0, errors: 1, status: 'failed' },
  { id: 'RUN-0923', start: '2026-11-23T06:00:00', minutes: 13, extracted: 377, processed: 370, errors: 7, status: 'success' },
]
export const DAILY_PROCESSED = { labels: ['21/11', '22/11', '23/11', '24/11', '25/11', '26/11', '27/11'], values: [310, 280, 360, 390, 340, 420, 412] }

export const AI_MODELS = [
  { id: 'm1', name: { ar: 'نموذج التنبؤ بالأسعار', en: 'Price prediction model' }, version: 'v0.3', updatedAt: '2026-11-20', status: 'running', icon: 'cpu',
    metrics: [['MAE', '7.8%'], ['R²', '0.81'], [{ ar: 'عينة التحقق', en: 'Validation set' }, '1,920']] },
  { id: 'm2', name: { ar: 'نموذج الرؤية الحاسوبية (التشابه)', en: 'Computer-vision similarity model' }, version: 'v0.2', updatedAt: '2026-11-14', status: 'running', icon: 'eye',
    metrics: [['Top-5 recall', '0.74'], [{ ar: 'حجم الفهرس', en: 'Index size' }, '9,600'], [{ ar: 'زمن الاستجابة', en: 'Latency' }, '420ms']] },
]
export const MODEL_VERSIONS = [
  { version: 'v0.3', model: { ar: 'التنبؤ', en: 'Prediction' }, date: '2026-11-20', metric: 'MAE 7.8%', status: 'active' },
  { version: 'v0.2', model: { ar: 'التنبؤ', en: 'Prediction' }, date: '2026-11-02', metric: 'MAE 9.4%', status: 'archived' },
  { version: 'v0.2', model: { ar: 'الرؤية', en: 'Vision' }, date: '2026-11-14', metric: 'Recall 0.74', status: 'active' },
]

export const SERVICES = [
  { key: 'api', ar: 'واجهة API', en: 'API', status: 'ok' },
  { key: 'db', ar: 'قاعدة البيانات', en: 'Database', status: 'ok' },
  { key: 'predict', ar: 'خدمة التنبؤ', en: 'Prediction service', status: 'ok' },
  { key: 'vision', ar: 'خدمة الرؤية', en: 'Vision service', status: 'slow' },
  { key: 'fx', ar: 'مزوّد سعر الصرف', en: 'FX provider', status: 'down' },
]
export const SYSTEM_LOGS = [
  { at: '2026-11-27T18:02:00', level: 'error', service: { ar: 'مزوّد الصرف', en: 'FX provider' }, message: 'Timeout after 10s — using last stored value', id: 'ERR-5512' },
  { at: '2026-11-27T06:20:00', level: 'error', service: { ar: 'الجمع', en: 'Collect' }, message: 'Source #3: connection timeout', id: 'ERR-5508' },
  { at: '2026-11-27T06:14:00', level: 'warning', service: { ar: 'التنظيف', en: 'Clean' }, message: '41 records with missing fields', id: 'WRN-2201' },
  { at: '2026-11-26T22:40:00', level: 'info', service: { ar: 'الرؤية', en: 'Vision' }, message: 'Index rebuild completed', id: 'INF-0931' },
]
export const AUDIT_LOG = [
  { at: '2026-11-27T17:55:00', admin: 'مدير النظام', action: 'disableUser', target: 'ريم حداد', details: { ar: 'سبب: نشاط مشبوه', en: 'Reason: suspicious activity' } },
  { at: '2026-11-25T18:03:00', admin: 'مدير النظام', action: 'editFx', target: 'USD 25/11', details: { ar: '12,900 → 12,950', en: '12,900 → 12,950' } },
  { at: '2026-11-24T10:20:00', admin: 'مدير النظام', action: 'approveRecord', target: 'PR-10482', details: { ar: 'نشر بعد مراجعة', en: 'Published after review' } },
  { at: '2026-11-22T09:00:00', admin: 'مدير النظام', action: 'rejectRecord', target: 'PR-10471', details: { ar: 'حقول ناقصة', en: 'Missing fields' } },
]

/* RBAC matrix — mirrors the Figma "Roles & permissions" frame */
export const PERMISSION_MATRIX = [
  { fn: { ar: 'الصفحة الرئيسية والمعلومات العامة', en: 'Home & public information' }, guest: ['view', 'neutral'], user: ['view', 'ok'], admin: ['view', 'ok'] },
  { fn: { ar: 'البحث واستعراض العقارات المنشورة', en: 'Search & browse published listings' }, guest: ['publicSearch', 'neutral'], user: ['fullSearch', 'ok'], admin: ['manageRecords', 'ok'] },
  { fn: { ar: 'البحث بالصورة', en: 'Visual search' }, guest: ['previewThenLogin', 'assumption'], user: ['use', 'ok'], admin: ['monitor', 'ok'] },
  { fn: { ar: 'طلب التقييم الذكي', en: 'Smart valuation' }, guest: ['unsavedTrial', 'assumption'], user: ['createSave', 'ok'], admin: ['monitorOnly', 'ok'] },
  { fn: { ar: 'المستشار الاستثماري', en: 'Investment advisor' }, guest: ['threeMessages', 'assumption'], user: ['useSave', 'ok'], admin: ['serviceStatus', 'ok'] },
  { fn: { ar: 'المفضلة والسجلات والمحادثات', en: 'Favorites, history, conversations' }, guest: ['na', 'off'], user: ['ownOnly', 'ok'], admin: ['noDefaultAccess', 'off'] },
  { fn: { ar: 'الملف الشخصي', en: 'Profile' }, guest: ['na', 'off'], user: ['ownProfile', 'ok'], admin: ['accountStatus', 'ok'] },
  { fn: { ar: 'إدارة المستخدمين والصلاحيات', en: 'User & permission management' }, guest: ['na', 'off'], user: ['forbidden', 'deny'], admin: ['allowed', 'ok'] },
  { fn: { ar: 'البيانات الخام وجودة المعالجة', en: 'Raw data & processing quality' }, guest: ['na', 'off'], user: ['na', 'off'], admin: ['reviewManage', 'ok'] },
  { fn: { ar: 'مصادر الجمع وخط المعالجة', en: 'Sources & pipeline' }, guest: ['na', 'off'], user: ['na', 'off'], admin: ['monitorManage', 'ok'] },
  { fn: { ar: 'أسعار الصرف', en: 'Exchange rates' }, guest: ['readValue', 'neutral'], user: ['readOnly', 'neutral'], admin: ['manageRecords', 'ok'] },
  { fn: { ar: 'نماذج الذكاء الاصطناعي', en: 'AI models' }, guest: ['na', 'off'], user: ['outputsOnly', 'neutral'], admin: ['statusVersions', 'ok'] },
  { fn: { ar: 'سجلات النظام والأخطاء', en: 'System & error logs' }, guest: ['na', 'off'], user: ['na', 'off'], admin: ['view', 'ok'] },
]
export const PERMISSION_LABELS = {
  view: ['مشاهدة', 'View'], publicSearch: ['بحث عام', 'Public search'], fullSearch: ['بحث كامل', 'Full search'], manageRecords: ['إدارة السجلات', 'Manage records'],
  previewThenLogin: ['معاينة ثم دخول', 'Preview, then sign in'], use: ['استخدام', 'Use'], monitor: ['مراقبة الخدمة', 'Monitor service'],
  unsavedTrial: ['تجربة غير محفوظة', 'Unsaved trial'], createSave: ['إنشاء وحفظ', 'Create & save'], monitorOnly: ['مراقبة فقط', 'Monitor only'],
  threeMessages: ['3 رسائل تجريبية', '3 trial messages'], useSave: ['استخدام وحفظ', 'Use & save'], serviceStatus: ['حالة الخدمة فقط', 'Service status only'],
  na: ['غير متاح', 'Not available'], ownOnly: ['بياناته فقط', 'Own data only'], noDefaultAccess: ['لا اطلاع افتراضي', 'No default access'],
  ownProfile: ['ملفه فقط', 'Own profile'], accountStatus: ['حالة الحساب', 'Account status'], forbidden: ['ممنوع', 'Forbidden'], allowed: ['مسموح', 'Allowed'],
  reviewManage: ['مراجعة وإدارة', 'Review & manage'], monitorManage: ['مراقبة وإدارة', 'Monitor & manage'], readValue: ['قراءة القيمة', 'Read value'],
  readOnly: ['قراءة فقط', 'Read only'], outputsOnly: ['المخرجات فقط', 'Outputs only'], statusVersions: ['الحالة والإصدارات', 'Status & versions'],
}
