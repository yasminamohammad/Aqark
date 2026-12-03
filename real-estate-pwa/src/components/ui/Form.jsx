import { useId } from 'react'

export function Field({ label, required, help, error, children, className = '' }) {
  return (
    <div className={'field ' + (error ? 'has-error ' : '') + className}>
      {label && <span className="field-label">{label}{required && <span className="req" aria-hidden="true">*</span>}</span>}
      {children}
      {(error || help) && <span className="field-help" role={error ? 'alert' : undefined}>{error || help}</span>}
    </div>
  )
}

export function TextField({ label, required, help, error, className, ...rest }) {
  const id = useId()
  return (
    <Field label={<label htmlFor={id}>{label}</label>} required={required} help={help} error={error} className={className}>
      <input id={id} className="input" aria-invalid={!!error} required={required} {...rest} />
    </Field>
  )
}

export function SelectField({ label, required, help, error, options, className, placeholder, ...rest }) {
  const id = useId()
  return (
    <Field label={<label htmlFor={id}>{label}</label>} required={required} help={help} error={error} className={className}>
      <select id={id} className="select" aria-invalid={!!error} required={required} {...rest}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  )
}

/** Chip group acting as radio buttons */
export function ChoiceField({ label, required, options, value, onChange, help, error }) {
  return (
    <Field label={label} required={required} help={help} error={error}>
      <div className="chips" role="radiogroup" aria-label={typeof label === 'string' ? label : undefined}>
        {options.map((o) => (
          <button key={String(o.value)} type="button" role="radio" aria-checked={value === o.value}
            className={'chip' + (value === o.value ? ' active' : '')} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </Field>
  )
}

export function Checkbox({ label, checked, onChange }) {
  return (
    <label className="check">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  )
}
