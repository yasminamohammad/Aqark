import { DemoTag } from './Badge'
import { useI18n } from '../../i18n/I18nProvider'

/* Static SVG charts — readable, no motion. */
export function LineChart({ title, values, labels, note, color, height = 200, demo = true }) {
  const { isRTL } = useI18n()
  const w = 600, h = height, pad = 12
  const max = Math.max(...values), min = Math.min(...values)
  const pts = values.map((v, i) => {
    const x = pad + (i * (w - 2 * pad)) / (values.length - 1)
    const y = h - 24 - ((v - min) / (max - min || 1)) * (h - 48)
    return [isRTL ? w - x : x, y]
  })
  const lbls = labels || []
  return (
    <div className="card chart stack">
      <div className="row-between">
        <h3 className="card-title">{title}</h3>
        {demo && <DemoTag />}
      </div>
      <svg viewBox={`0 0 ${w} ${h + 18}`} role="img" aria-label={title}>
        {[0, 1, 2, 3, 4].map((i) => <line key={i} className="grid-line" x1="0" x2={w} y1={(i * (h - 24)) / 4 + 12} y2={(i * (h - 24)) / 4 + 12} />)}
        <polyline className={'series' + (color === 'gold' ? ' gold' : '')} points={pts.map((p) => p.join(',')).join(' ')} />
        {pts.map((p, i) => <circle key={i} className={'dot' + (color === 'gold' ? ' gold' : '')} cx={p[0]} cy={p[1]} r="4"><title>{values[i]}</title></circle>)}
        {lbls.map((l, i) => <text key={i} className="x-label" x={pts[i] ? pts[i][0] : 0} y={h + 14} textAnchor="middle">{l}</text>)}
      </svg>
      {note && <p className="t-caption muted">{note}</p>}
    </div>
  )
}

/** items: [{ label, value, display, tone: 'navy'|'gold'|'slate' }] */
export function BarList({ title, items, demo = true }) {
  const max = Math.max(...items.map((i) => i.value))
  return (
    <div className="card stack">
      <div className="row-between">
        <h3 className="card-title">{title}</h3>
        {demo && <DemoTag />}
      </div>
      {items.map((it) => (
        <div className="bar-row" key={it.label}>
          <div className="row-between t-small"><span>{it.label}</span><strong className="t-num heading">{it.display}</strong></div>
          <div className="bar-track"><div className={'bar-value ' + (it.tone || '')} style={{ width: `${(it.value / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  )
}
