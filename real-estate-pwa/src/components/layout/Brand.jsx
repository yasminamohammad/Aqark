import Icon from '../ui/Icon'
import { Link } from '../../router/Router'

export default function Brand({ to = '/' }) {
  return (
    <Link to={to} className="brand" aria-label="عقار AI — Aqaar AI">
      <span className="brand-mark"><Icon name="building" size={22} /></span>
      <span className="brand-name"><strong>عقار AI</strong><span>Aqaar AI</span></span>
    </Link>
  )
}
