import { useState } from 'react'
import Icon from '../ui/Icon'
import { useI18n } from '../../i18n/I18nProvider'

/* Photo with a branded fallback when the image is missing or fails to load. */
export default function PropertyImage({ src, alt, tone = 1, className = '' }) {
  const [failed, setFailed] = useState(false)
  const { tr } = useI18n()
  if (!src || failed) {
    return (
      <div className={'pimg-fallback t' + (((tone - 1) % 3) + 1) + ' ' + className} role="img" aria-label={alt}>
        <Icon name="image" size={28} />
        <span>{tr('صورة عقار — غير متاحة', 'Property photo unavailable')}</span>
      </div>
    )
  }
  return <img className={'pimg ' + className} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
}
