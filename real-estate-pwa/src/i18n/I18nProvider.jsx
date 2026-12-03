import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from './translations'
import { storage } from '../services/storage'

const I18nContext = createContext(null)

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => storage.get('lang', 'ar'))

  useEffect(() => {
    storage.set('lang', lang)
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    }
  }, [lang])

  const t = useCallback((key) => translations[lang][key] ?? translations.ar[key] ?? key, [lang])
  /** Inline bilingual copy: tr('نص عربي', 'English text') */
  const tr = useCallback((ar, en) => (lang === 'ar' ? ar : en ?? ar), [lang])
  const toggle = useCallback(() => setLang((l) => (l === 'ar' ? 'en' : 'ar')), [])

  const value = useMemo(() => {
    const isRTL = lang === 'ar'
    // Latin digits everywhere for financial clarity (as in the approved Figma design)
    const num = (n, opts) => (n == null || Number.isNaN(n) ? '—' : new Intl.NumberFormat('en-US', opts || { maximumFractionDigits: 0 }).format(n))
    const syp = (n) => (n == null ? '—' : `${num(Math.round(n))} ${translations[lang].syp}`)
    const compact = (n) => {
      if (n == null) return '—'
      const abs = Math.abs(n)
      if (abs >= 1e9) return isRTL ? `${num(n / 1e9, { maximumFractionDigits: 2 })} مليار` : `${num(n / 1e9, { maximumFractionDigits: 2 })}B`
      if (abs >= 1e6) return isRTL ? `${num(n / 1e6, { maximumFractionDigits: 1 })} مليون` : `${num(n / 1e6, { maximumFractionDigits: 1 })}M`
      return num(n)
    }
    const date = (iso, withTime) => {
      if (!iso) return '—'
      const d = new Date(iso)
      const pad = (x) => String(x).padStart(2, '0')
      const s = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`
      return withTime ? `${s} ${pad(d.getHours())}:${pad(d.getMinutes())}` : s
    }
    return { lang, isRTL, setLang, toggle, t, tr, num, syp, compact, date }
  }, [lang, t, tr, toggle])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>')
  return ctx
}
