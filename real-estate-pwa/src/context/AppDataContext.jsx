/* Per-user data (favorites, valuations, conversations, compare list), toasts
   and the current exchange rate.
   Ownership: data is stored under the signed-in user's id only; there is no
   way to read another user's bucket from the UI. Guests keep an unsaved,
   in-memory session (brief: guest valuation = unsaved trial). */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { storage } from '../services/storage'
import { api } from '../services/api'

const DataContext = createContext(null)
const ToastContext = createContext(null)
const FxContext = createContext(null)

const EMPTY = { favorites: [], valuations: [], conversations: [], compare: [] }
const GUEST_ADVISOR_LIMIT = 3

export function AppDataProvider({ children }) {
  const { user } = useAuth()
  const key = user ? 'data:' + user.id : null
  const [data, setData] = useState(EMPTY)
  const [guestMessages, setGuestMessages] = useState(0)

  useEffect(() => {
    if (key) {
      const seeded = storage.get(key, null)
      setData(seeded || (user.role === 'User' ? seedFor(user.id) : EMPTY))
    } else setData(EMPTY)
  }, [key, user])

  const update = useCallback((fn) => {
    setData((prev) => {
      const next = fn(prev)
      if (key) storage.set(key, next)
      return next
    })
  }, [key])

  const api_ = useMemo(() => ({
    ...data,
    isFavorite: (id) => data.favorites.includes(id),
    toggleFavorite: (id) => update((d) => ({ ...d, favorites: d.favorites.includes(id) ? d.favorites.filter((x) => x !== id) : [id, ...d.favorites] })),
    saveValuation: (v) => update((d) => ({ ...d, valuations: [v, ...d.valuations.filter((x) => x.id !== v.id)] })),
    removeValuation: (id) => update((d) => ({ ...d, valuations: d.valuations.filter((x) => x.id !== id) })),
    saveConversation: (c) => update((d) => ({ ...d, conversations: [c, ...d.conversations.filter((x) => x.id !== c.id)] })),
    removeConversation: (id) => update((d) => ({ ...d, conversations: d.conversations.filter((x) => x.id !== id) })),
    inCompare: (id) => data.compare.includes(id),
    toggleCompare: (id) => update((d) => ({ ...d, compare: d.compare.includes(id) ? d.compare.filter((x) => x !== id) : [...d.compare, id].slice(-3) })),
    canPersist: !!key,
    guestMessages,
    guestLimit: GUEST_ADVISOR_LIMIT,
    countGuestMessage: () => setGuestMessages((n) => n + 1),
  }), [data, update, key, guestMessages])

  return <DataContext.Provider value={api_}>{children}</DataContext.Provider>
}

function seedFor() {
  return {
    favorites: ['10482', '10484', '10486', '10493'],
    compare: ['10482', '10487', '10484'],
    valuations: [
      { id: 'val-seed-1', createdAt: '2026-11-27T18:04:00', listing: 'sale', input: { district: 'mezzeh', type: 'apartment', area: 140 }, low: 1.1e9, mid: 1.16e9, high: 1.22e9, offered: 1.25e9, diff: { position: 'above', pct: 7.8 }, fx: { value: 13000, base: 'USD', source: { ar: 'مصدر تجريبي', en: 'Demo source' }, updatedAt: '2026-11-27T18:00:00' }, demo: true, comparableIds: ['10482', '10487', '10491', '10485'], comparablesCount: 24, assumptions: [] },
      { id: 'val-seed-2', createdAt: '2026-11-21T12:30:00', listing: 'sale', input: { district: 'malki', type: 'house', area: 210 }, low: 1.45e9, mid: 1.57e9, high: 1.7e9, offered: null, diff: null, fx: { value: 12950, base: 'USD', source: { ar: 'مصدر تجريبي', en: 'Demo source' }, updatedAt: '2026-11-21T18:00:00' }, demo: true, comparableIds: ['10486', '10493'], comparablesCount: 12, assumptions: [] },
    ],
    conversations: [
      { id: 'conv-seed-1', title: { ar: 'احسب العائد الإيجاري لشقة المزة', en: 'Rental yield for the Mezzeh flat' }, propertyId: '10482', updatedAt: '2026-11-27T17:00:00', messages: [] },
      { id: 'conv-seed-2', title: { ar: 'مقارنة المزة وكفرسوسة', en: 'Mezzeh vs Kafr Sousa' }, propertyId: null, updatedAt: '2026-11-26T12:00:00', messages: [] },
    ],
  }
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)
  const push = useCallback((type, text) => {
    const id = ++idRef.current
    setToasts((t) => [...t, { id, type, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000)
  }, [])
  const value = useMemo(() => ({ success: (t) => push('success', t), error: (t) => push('error', t), info: (t) => push('info', t) }), [push])
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={'toast ' + t.type}>
            <ToastIcon type={t.type} />
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
function ToastIcon({ type }) {
  const d = type === 'error' ? 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3ZM12 9v4M12 17h.01' : type === 'success' ? 'M20 6 9 17l-5-5' : 'M12 16v-4M12 8h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0'
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
}

export function FxProvider({ children }) {
  const [state, setState] = useState({ rate: null, loading: true, error: false })
  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: false }))
    api.getFxCurrent().then((r) => setState({ rate: r.data, demo: r.demo, loading: false, error: false })).catch(() => setState({ rate: null, loading: false, error: true }))
  }, [])
  useEffect(() => { load() }, [load])
  const value = useMemo(() => ({ ...state, reload: load }), [state, load])
  return <FxContext.Provider value={value}>{children}</FxContext.Provider>
}

export const useUserData = () => useContext(DataContext)
export const useToast = () => useContext(ToastContext)
export const useFx = () => useContext(FxContext)
