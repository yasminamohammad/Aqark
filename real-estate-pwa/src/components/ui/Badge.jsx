import Icon from './Icon'
import { useI18n } from '../../i18n/I18nProvider'

/* tone: sale | rent | available | sold | rented | uncertain | success | warning | error | neutral */
export default function Badge({ tone = 'neutral', children }) {
  return <span className={'badge badge-' + tone}>{children}</span>
}

export function DemoTag({ label }) {
  const { t } = useI18n()
  return (
    <span className="demo-tag" title={t('demo')}>
      <Icon name="alert" size={12} />
      {label || t('demo')}
    </span>
  )
}

export function ListingBadges({ property }) {
  const { t } = useI18n()
  const statusTone = { available: 'available', sold: 'sold', rented: 'rented', uncertain: 'uncertain' }[property.status]
  return (
    <>
      <Badge tone={property.listing === 'rent' ? 'rent' : 'sale'}>{t(property.listing === 'rent' ? 'rent' : 'sale')}</Badge>
      <Badge tone={statusTone}>{t(property.status)}</Badge>
    </>
  )
}

export function DiffBadge({ position, pct }) {
  const { tr, num } = useI18n()
  if (!position) return <Badge tone="neutral">{tr('بدون سعر معروض', 'No listed price')}</Badge>
  const label = {
    above: tr('أعلى من التقدير', 'Above estimate'),
    below: tr('أقل من التقدير', 'Below estimate'),
    within: tr('ضمن النطاق', 'Within range'),
  }[position]
  return <Badge tone="neutral">{label}{pct != null && position !== 'within' ? ` · ${num(Math.abs(pct), { maximumFractionDigits: 1 })}%` : ''}</Badge>
}
