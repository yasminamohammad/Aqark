import { useState } from 'react'
import Icon from '../ui/Icon'
import Button from '../ui/Button'
import { useRouter } from '../../router/Router'
import { useI18n } from '../../i18n/I18nProvider'

/* Natural-language search + image search entry (camera). */
export default function SearchBar({ initial = '', compact }) {
  const [q, setQ] = useState(initial)
  const { navigate } = useRouter()
  const { t } = useI18n()
  const submit = (e) => {
    e.preventDefault()
    navigate('/properties' + (q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''))
  }
  return (
    <form className={'searchbar' + (compact ? ' compact' : '')} onSubmit={submit} role="search">
      <Icon name="search" size={22} />
      <label className="sr-only" htmlFor="nl-search">{t('search')}</label>
      <input id="nl-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('searchPlaceholder')} />
      <button type="button" className="icon-btn" aria-label={t('imageSearch')} title={t('imageSearch')} onClick={() => navigate('/visual-search')}>
        <Icon name="camera" size={20} />
      </button>
      <Button type="submit" icon="search">{t('search')}</Button>
    </form>
  )
}
