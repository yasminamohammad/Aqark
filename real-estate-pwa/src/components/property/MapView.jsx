import Icon from '../ui/Icon'
import Button from '../ui/Button'
import PropertyImage from './PropertyImage'
import { useI18n } from '../../i18n/I18nProvider'
import { DISTRICTS } from '../../data/demo'

/* Illustrative map. Positions are DISTRICT-LEVEL demo coordinates — no real
   latitude/longitude is invented. Swap for Leaflet/MapLibre once the pipeline
   provides verified coordinates. */
export default function MapView({ properties, selectedId, onSelect, compact, showPopup = true }) {
  const { tr, lang, compact: short, t } = useI18n()
  const selected = properties.find((p) => p.id === selectedId)
  return (
    <div className={'map' + (compact ? ' map-area' : '')} style={compact ? { minHeight: 260 } : undefined}>
      <svg className="map-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <rect width="100" height="100" fill="#F6F7F8" />
        {[[5, 6, 16, 20], [36, 8, 24, 18], [72, 10, 20, 16], [6, 42, 14, 14], [36, 40, 22, 14], [72, 66, 22, 20], [8, 62, 18, 12]].map((b, i) => (
          <rect key={i} x={b[0]} y={b[1]} width={b[2]} height={b[3]} rx="2" fill="#F2E9D7" opacity="0.6" />
        ))}
        {[[0, 30, 100, 34], [0, 62, 100, 58], [25, 0, 30, 100], [66, 0, 60, 100], [0, 85, 50, 95]].map((s, i) => (
          <line key={i} x1={s[0]} y1={s[1]} x2={s[2]} y2={s[3]} stroke="#E3E7EB" strokeWidth="2.2" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 10 }} />
        ))}
      </svg>
      {Object.entries(DISTRICTS).map(([k, d]) => (
        <span key={k} className="map-label" style={{ left: `${d.center[0] - 6}%`, top: `${d.center[1] + 4}%` }}>{d[lang]}</span>
      ))}
      {properties.map((p) => (
        <button key={p.id} type="button" className={'map-pin' + (p.id === selectedId ? ' selected' : '')}
          style={{ left: `${p.pos[0]}%`, top: `${p.pos[1]}%` }} onClick={() => onSelect && onSelect(p.id)}
          aria-label={`${p.title[lang]} — ${short(p.price)}`} aria-pressed={p.id === selectedId}>
          {short(p.price)}{p.listing === 'rent' ? (lang === 'ar' ? '/ش' : '/mo') : ''}
        </button>
      ))}
      {showPopup && selected && (
        <div className="map-pop" style={{ left: `min(max(${selected.pos[0]}% - 130px, 12px), calc(100% - 272px))`, top: `min(calc(${selected.pos[1]}% + 24px), calc(100% - 270px))` }}>
          <div className="thumb"><PropertyImage src={selected.photos?.[0]} alt="" /></div>
          <strong className="t-price heading">{short(selected.price)} {t('syp')}</strong>
          <span className="t-label">{selected.title[lang]}</span>
          <span className="t-caption muted">{DISTRICTS[selected.district][lang]} · {selected.area} {t('sqm')}</span>
          <Button size="sm" to={`/properties/${selected.id}`} block>{tr('عرض التفاصيل', 'View details')}</Button>
        </div>
      )}
      <span className="map-note"><Icon name="info" size={14} />{tr('خريطة توضيحية — مواقع على مستوى المنطقة (بيانات تجريبية)', 'Illustrative map — area-level positions (demo data)')}</span>
    </div>
  )
}
