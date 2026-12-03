import Icon from '../ui/Icon'
import Button from '../ui/Button'
import { Checkbox, ChoiceField, SelectField, TextField, Field } from '../ui/Form'
import { useI18n } from '../../i18n/I18nProvider'
import { CITIES, DISTRICTS, PROPERTY_TYPES, FINISHING } from '../../data/demo'
import { DEFAULT_FILTERS } from '../../services/propertyQuery'

export default function PropertyFilters({ value, onChange, mobileHidden }) {
  const { tr, lang } = useI18n()
  const set = (patch) => onChange({ ...value, ...patch })
  const toggleDistrict = (k) => set({ districts: value.districts.includes(k) ? value.districts.filter((x) => x !== k) : [...value.districts, k] })

  return (
    <aside className={'filters' + (mobileHidden ? ' mobile-hidden' : '')} aria-label={tr('الفلاتر', 'Filters')}>
      <div className="filters-head">
        <span className="row" style={{ gap: 8 }}><Icon name="filter" size={18} /><strong className="t-h4 heading">{tr('الفلاتر', 'Filters')}</strong></span>
        <button type="button" className="link-btn" onClick={() => onChange({ ...DEFAULT_FILTERS })}>{tr('مسح الكل', 'Clear all')}</button>
      </div>
      <SelectField label={tr('المدينة', 'City')} value={value.city} onChange={(e) => set({ city: e.target.value })}
        placeholder={tr('كل المدن', 'All cities')} options={CITIES.map((c) => ({ value: c.key, label: c[lang] }))} />
      <Field label={tr('المنطقة', 'District')}>
        <div className="chips">
          {Object.entries(DISTRICTS).map(([k, d]) => (
            <button key={k} type="button" className={'chip' + (value.districts.includes(k) ? ' active' : '')} aria-pressed={value.districts.includes(k)} onClick={() => toggleDistrict(k)}>{d[lang]}</button>
          ))}
        </div>
      </Field>
      <ChoiceField label={tr('نوع الإعلان', 'Listing type')} value={value.listing} onChange={(v) => set({ listing: v })}
        options={[{ value: 'all', label: tr('الكل', 'All') }, { value: 'sale', label: tr('بيع', 'Sale') }, { value: 'rent', label: tr('إيجار', 'Rent') }]} />
      <ChoiceField label={tr('نوع العقار', 'Property type')} value={value.type} onChange={(v) => set({ type: v === value.type ? '' : v })}
        options={PROPERTY_TYPES.map((p) => ({ value: p.key, label: p[lang] }))} />
      <div className="grid grid-2" style={{ gap: 12 }}>
        <TextField label={tr('السعر من (ل.س)', 'Price from (SYP)')} inputMode="numeric" value={value.priceMin} onChange={(e) => set({ priceMin: e.target.value.replace(/\D/g, '') })} />
        <TextField label={tr('إلى', 'to')} inputMode="numeric" value={value.priceMax} onChange={(e) => set({ priceMax: e.target.value.replace(/\D/g, '') })} />
        <TextField label={tr('المساحة من (م²)', 'Area from (m²)')} inputMode="numeric" value={value.areaMin} onChange={(e) => set({ areaMin: e.target.value.replace(/\D/g, '') })} />
        <TextField label={tr('إلى', 'to')} inputMode="numeric" value={value.areaMax} onChange={(e) => set({ areaMax: e.target.value.replace(/\D/g, '') })} />
      </div>
      <ChoiceField label={tr('عدد الغرف', 'Rooms')} value={value.rooms} onChange={(v) => set({ rooms: v === value.rooms ? '' : v })}
        options={['1', '2', '3', '4'].map((r) => ({ value: r, label: r === '4' ? '4+' : r }))} />
      <ChoiceField label={tr('حالة العقار', 'Listing status')} value={value.status} onChange={(v) => set({ status: v === value.status ? '' : v })}
        options={[{ value: 'available', label: tr('متاح', 'Available') }, { value: 'uncertain', label: tr('غير مؤكد', 'Unconfirmed') }]} />
      <SelectField label={tr('الإكساء', 'Finishing')} value={value.finishing} onChange={(e) => set({ finishing: e.target.value })}
        placeholder={tr('أي إكساء', 'Any')} options={FINISHING.map((f) => ({ value: f.key, label: f[lang] }))} />
      <Field label={tr('مواصفات إضافية', 'Extra features')}>
        <div className="stack-8">
          <Checkbox label={tr('مصعد', 'Elevator')} checked={value.elevator} onChange={(v) => set({ elevator: v })} />
          <Checkbox label={tr('موقف سيارات', 'Parking')} checked={value.parking} onChange={(v) => set({ parking: v })} />
          <Checkbox label={tr('شرفة', 'Balcony')} checked={value.balcony} onChange={(v) => set({ balcony: v })} />
        </div>
      </Field>
      <Button variant="secondary" icon="filter" block onClick={() => onChange({ ...value })}>{tr('تطبيق الفلاتر', 'Apply filters')}</Button>
    </aside>
  )
}
