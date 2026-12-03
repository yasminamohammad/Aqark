import Icon from '../ui/Icon'
import Brand from './Brand'
import PropertyImage from '../property/PropertyImage'
import { useI18n } from '../../i18n/I18nProvider'
import { PHOTOS } from '../../data/photos'

export default function AuthLayout({ children }) {
  const { tr, lang, toggle, t } = useI18n()
  return (
    <div className="auth">
      <div className="auth-form">
        <div className="row-between" style={{ width: 'min(440px, 100%)' }}>
          <Brand />
          <button type="button" className="lang-btn" onClick={toggle}><Icon name="globe" size={18} />{lang === 'ar' ? 'EN' : 'العربية'}</button>
        </div>
        {children}
      </div>
      <div className="auth-brand">
        <div className="row" style={{ gap: 10 }}>
          <span className="brand-mark" style={{ background: 'var(--gold-500)', color: 'var(--navy-800)' }}><Icon name="building" size={22} /></span>
          <strong className="t-h3">{t('brand')}</strong>
        </div>
        <div className="stack">
          <h2>{tr('ابحث، قيّم، وافهم جدوى الاستثمار — في مكان واحد.', 'Search, value and understand investment potential — in one place.')}</h2>
          <p>{tr('تقديرات مدعومة بالذكاء الاصطناعي مرتبطة بأقرب سعر صرف متاح، مع إظهار المصدر وتاريخ التحديث.', 'AI-supported estimates linked to the nearest available exchange rate, with source and update time shown.')}</p>
        </div>
        <div className="photo"><PropertyImage src={PHOTOS.modern1} alt="" tone={3} /></div>
        <span className="t-caption" style={{ opacity: 0.6 }}>{t('illustrativePhotos')}</span>
      </div>
    </div>
  )
}
