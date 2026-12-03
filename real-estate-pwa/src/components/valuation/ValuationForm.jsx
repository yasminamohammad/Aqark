import { useState } from 'react'
import Button from '../ui/Button'
import { ChoiceField, SelectField, TextField } from '../ui/Form'
import { useI18n } from '../../i18n/I18nProvider'
import { CITIES, DISTRICTS, PROPERTY_TYPES, FINISHING } from '../../data/demo'

export const EMPTY_VALUATION = {
  city: 'damascus', district: '', type: 'apartment', purpose: 'buy', area: '', rooms: '', baths: '', floor: '', age: '',
  finishing: 'good', elevator: true, parking: false, view: '', balcony: true, offeredPrice: '', currency: 'SYP',
}
const REQUIRED = ['city', 'district', 'type', 'purpose', 'area', 'rooms']

function Group({ letter, title, children }) {
  return (
    <section className="card stack" aria-labelledby={'g-' + letter}>
      <div className="row" style={{ gap: 10 }}><span className="step-badge">{letter}</span><h2 id={'g-' + letter} className="t-h4 heading">{title}</h2></div>
      {children}
    </section>
  )
}

export default function ValuationForm({ value, onChange, onSubmit, onReset }) {
  const { tr, lang } = useI18n()
  const [errors, setErrors] = useState({})
  const set = (patch) => onChange({ ...value, ...patch })
  const digits = (v) => v.replace(/[^\d]/g, '')
  const yesNo = [{ value: true, label: tr('متوفر', 'Yes') }, { value: false, label: tr('غير متوفر', 'No') }]

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    for (const k of REQUIRED) if (value[k] === '' || value[k] == null) errs[k] = tr('هذا الحقل مطلوب', 'This field is required')
    if (value.area && (Number(value.area) < 15 || Number(value.area) > 5000)) errs.area = tr('أدخل مساحة بين 15 و5000 م²', 'Enter an area between 15 and 5000 m²')
    setErrors(errs)
    if (Object.keys(errs).length === 0) onSubmit(value)
  }

  return (
    <form className="stack-24" onSubmit={submit} noValidate id="valuation-form">
      <Group letter={tr('أ', 'A')} title={tr('الموقع ونوع العقار', 'Location & property type')}>
        <div className="form-grid">
          <SelectField label={tr('المدينة', 'City')} required value={value.city} error={errors.city} onChange={(e) => set({ city: e.target.value })} options={CITIES.map((c) => ({ value: c.key, label: c[lang] }))} />
          <SelectField label={tr('المنطقة', 'District')} required value={value.district} error={errors.district} placeholder={tr('اختر المنطقة', 'Choose district')} onChange={(e) => set({ district: e.target.value })} options={Object.entries(DISTRICTS).map(([k, d]) => ({ value: k, label: d[lang] }))} />
          <ChoiceField label={tr('نوع العقار', 'Property type')} required value={value.type} error={errors.type} onChange={(v) => set({ type: v })} options={PROPERTY_TYPES.map((p) => ({ value: p.key, label: p[lang] }))} />
          <ChoiceField label={tr('غرض التقييم', 'Purpose')} required value={value.purpose} error={errors.purpose} onChange={(v) => set({ purpose: v })}
            options={[{ value: 'buy', label: tr('شراء', 'Buy') }, { value: 'sell', label: tr('بيع', 'Sell') }, { value: 'rent', label: tr('إيجار', 'Rent') }, { value: 'invest', label: tr('استثماري', 'Investment') }]} />
        </div>
      </Group>
      <Group letter={tr('ب', 'B')} title={tr('مواصفات العقار', 'Property specifications')}>
        <div className="form-grid">
          <TextField label={tr('المساحة (م²)', 'Area (m²)')} required inputMode="numeric" value={value.area} error={errors.area} onChange={(e) => set({ area: digits(e.target.value) })} />
          <TextField label={tr('عدد الغرف', 'Rooms')} required inputMode="numeric" value={value.rooms} error={errors.rooms} onChange={(e) => set({ rooms: digits(e.target.value) })} />
          <TextField label={tr('عدد الحمامات', 'Bathrooms')} inputMode="numeric" value={value.baths} onChange={(e) => set({ baths: digits(e.target.value) })} />
          <TextField label={tr('الطابق', 'Floor')} inputMode="numeric" value={value.floor} onChange={(e) => set({ floor: digits(e.target.value) })} />
          <TextField label={tr('عمر البناء (سنوات)', 'Building age (years)')} inputMode="numeric" value={value.age} help={tr('اختياري، لكنه يحسّن دقة التقدير', 'Optional, but improves the estimate')} onChange={(e) => set({ age: digits(e.target.value) })} />
          <ChoiceField label={tr('نوع الإكساء', 'Finishing')} value={value.finishing} onChange={(v) => set({ finishing: v })} options={FINISHING.map((f) => ({ value: f.key, label: f[lang] }))} />
          <ChoiceField label={tr('المصعد', 'Elevator')} value={value.elevator} onChange={(v) => set({ elevator: v })} options={yesNo} />
          <ChoiceField label={tr('موقف سيارات', 'Parking')} value={value.parking} onChange={(v) => set({ parking: v })} options={yesNo} />
        </div>
      </Group>
      <Group letter={tr('ج', 'C')} title={tr('معلومات اختيارية', 'Optional information')}>
        <div className="form-grid">
          <TextField label={tr('الإطلالة', 'View')} value={value.view} onChange={(e) => set({ view: e.target.value })} />
          <ChoiceField label={tr('شرفة', 'Balcony')} value={value.balcony} onChange={(v) => set({ balcony: v })} options={[{ value: true, label: tr('نعم', 'Yes') }, { value: false, label: tr('لا', 'No') }]} />
          <TextField label={tr('السعر المعروض', 'Listed price')} inputMode="numeric" value={value.offeredPrice} onChange={(e) => set({ offeredPrice: digits(e.target.value) })} help={tr('لمقارنة السعر بالتقدير', 'To compare with the estimate')} />
          <SelectField label={tr('العملة', 'Currency')} value={value.currency} onChange={(e) => set({ currency: e.target.value })} options={[{ value: 'SYP', label: tr('ل.س — الليرة السورية', 'SYP — Syrian pound') }]} help={tr('يُحوَّل المعادل بالدولار حسب سعر الصرف المتاح', 'USD equivalent uses the available rate')} />
        </div>
      </Group>
      <div className="row show-mobile">
        <Button type="submit" icon="calc" block>{tr('احسب التقدير', 'Calculate estimate')}</Button>
        <Button variant="tertiary" onClick={onReset} block>{tr('مسح النموذج', 'Reset form')}</Button>
      </div>
    </form>
  )
}
