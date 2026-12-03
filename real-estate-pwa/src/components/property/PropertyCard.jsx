import Icon from '../ui/Icon'
import Button from '../ui/Button'
import { ListingBadges, DemoTag } from '../ui/Badge'
import PropertyImage from './PropertyImage'
import { Link, useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'
import { useUserData, useToast } from '../../context/AppDataContext'
import { DISTRICTS, CITIES } from '../../data/demo'

export function propertyLocation(p, lang) {
  const city = CITIES.find((c) => c.key === p.city)
  const d = DISTRICTS[p.district]
  return `${city ? city[lang] : ''} · ${d ? d[lang] : ''}`
}

export default function PropertyCard({ property: p, index = 0, onSelect, selected }) {
  const { t, tr, lang, num } = useI18n()
  const data = useUserData()
  const toast = useToast()
  const { navigate } = useRouter()
  const fav = data.isFavorite(p.id)

  const toggleFav = () => {
    if (!data.canPersist) { toast.info(tr('سجّل الدخول لحفظ العقارات في المفضلة.', 'Sign in to save favorites.')); return }
    data.toggleFavorite(p.id)
    toast.success(fav ? tr('أُزيل من المفضلة', 'Removed from favorites') : tr('أُضيف إلى المفضلة', 'Added to favorites'))
  }
  const share = async () => {
    const url = `${window.location.origin}/properties/${p.id}`
    try {
      if (navigator.share) await navigator.share({ title: p.title[lang], url })
      else { await navigator.clipboard.writeText(url); toast.success(tr('تم نسخ رابط العقار', 'Link copied')) }
    } catch { /* user cancelled */ }
  }

  return (
    <article className="pcard" style={selected ? { borderColor: 'var(--navy-800)', borderWidth: 2 } : undefined} onMouseEnter={onSelect ? () => onSelect(p.id) : undefined}>
      <div className="pcard-media">
        <Link to={`/properties/${p.id}`} aria-label={p.title[lang]}>
          <PropertyImage src={p.photos?.[0]} alt={p.title[lang]} tone={index + 1} />
        </Link>
        <div className="pcard-badges"><ListingBadges property={p} /></div>
        <button type="button" className="pcard-fav" aria-pressed={fav} aria-label={t('favorite')} onClick={toggleFav}>
          <Icon name="heart" size={18} />
        </button>
      </div>
      <div className="pcard-body">
        <div className="row-between">
          <div className="pcard-price">
            <strong>{num(p.price)}</strong>
            <span>{t('syp')}{p.listing === 'rent' ? ` ${t('perMonth')}` : ''}</span>
          </div>
          <DemoTag />
        </div>
        <Link to={`/properties/${p.id}`} className="pcard-title">{p.title[lang]}</Link>
        <div className="pcard-loc"><Icon name="pin" size={16} />{propertyLocation(p, lang)}</div>
        <div className="pcard-specs">
          <span title={tr('المساحة', 'Area')}><Icon name="area" size={16} />{p.area} {t('sqm')}</span>
          {p.rooms > 0 && <span title={tr('الغرف', 'Rooms')}><Icon name="bed" size={16} />{p.rooms}</span>}
          {p.baths > 0 && <span title={tr('الحمامات', 'Baths')}><Icon name="bath" size={16} />{p.baths}</span>}
        </div>
        <div className="pcard-actions">
          <Button variant="secondary" size="sm" icon="chart" onClick={() => navigate(`/valuation/result?property=${p.id}`)}>{t('analysePrice')}</Button>
          <button type="button" className="icon-btn" aria-label={t('share')} title={t('share')} onClick={share}><Icon name="share" size={16} /></button>
        </div>
      </div>
    </article>
  )
}

export function PropertyListItem({ property: p, index = 0, selected, onSelect, to }) {
  const { t, lang, num } = useI18n()
  const { navigate } = useRouter()
  return (
    <button type="button" className={'list-item' + (selected ? ' selected' : '')} onClick={() => (onSelect ? onSelect(p.id) : navigate(to || `/properties/${p.id}`))} onDoubleClick={() => navigate(`/properties/${p.id}`)}>
      <span className="thumb"><PropertyImage src={p.photos?.[0]} alt="" tone={index + 1} /></span>
      <span className="stack-8 grow" style={{ gap: 2 }}>
        <span className="row" style={{ gap: 6 }}><ListingBadges property={p} /></span>
        <strong className="t-num heading">{num(p.price)} {t('syp')}{p.listing === 'rent' ? ` ${t('perMonth')}` : ''}</strong>
        <span className="t-label">{p.title[lang]}</span>
        <span className="t-caption muted">{propertyLocation(p, lang)} · {p.area} {t('sqm')}</span>
      </span>
    </button>
  )
}
