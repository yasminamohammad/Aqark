import Icon from './Icon'
import { DemoTag } from './Badge'

export function KpiCard({ label, value, meta, icon = 'database', demo = true }) {
  return (
    <div className="kpi">
      <div className="kpi-head">
        <span className="kpi-label">{label}</span>
        <span className="kpi-icon"><Icon name={icon} size={16} /></span>
      </div>
      <div className="kpi-value t-num">{value}</div>
      <div className="kpi-foot">{meta && <span>{meta}</span>}{demo && <DemoTag />}</div>
    </div>
  )
}

export function KV({ label, value, strong }) {
  return (
    <div className="kv">
      <span>{label}</span>
      <span className={strong ? 't-price' : undefined}>{value}</span>
    </div>
  )
}

/** columns: [{ key, label, render?(row), width? }] */
export function DataTable({ columns, rows, empty, rowKey = 'id', caption }) {
  return (
    <div className="table-wrap">
      <table className="table">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>{columns.map((c) => <th key={c.key} style={c.width ? { width: c.width } : undefined} scope="col">{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td colSpan={columns.length}>{empty}</td></tr>
          )}
          {rows.map((r, i) => (
            <tr key={r[rowKey] ?? i}>
              {columns.map((c) => <td key={c.key}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="row">{actions}</div>}
    </div>
  )
}

export function SectionHead({ title, subtitle, action }) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Tabs({ items, value, onChange, label }) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {items.map((it) => (
        <button key={it.value} type="button" role="tab" aria-selected={value === it.value}
          className={'tab' + (value === it.value ? ' active' : '')} onClick={() => onChange(it.value)}>
          {it.label}
        </button>
      ))}
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder }) {
  return (
    <label className="search-input">
      <Icon name="search" size={18} className="muted" />
      <span className="sr-only">{placeholder}</span>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  )
}
