import Icon from './Icon'
import { Link } from '../../router/Router'

/* Button — variants: primary | secondary | tertiary | destructive. Static states only. */
export default function Button({ variant = 'primary', size, icon, iconEnd, block, to, children, className = '', demoDisabled, ...rest }) {
  const cls = ['btn', 'btn-' + variant, size === 'sm' && 'btn-sm', block && 'btn-block', className].filter(Boolean).join(' ')
  const content = (
    <>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children != null && <span className="btn-label">{children}</span>}
      {iconEnd && <Icon name={iconEnd} size={size === 'sm' ? 16 : 18} />}
    </>
  )
  if (to && !rest.disabled) return <Link to={to} className={cls} {...rest}>{content}</Link>
  return (
    <button type={rest.type || 'button'} className={cls} aria-disabled={demoDisabled || undefined} {...rest} disabled={rest.disabled || demoDisabled}>
      {content}
    </button>
  )
}

export function IconButton({ icon, label, className = '', size = 18, ...rest }) {
  return (
    <button type="button" className={'icon-btn ' + className} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={size} />
    </button>
  )
}
