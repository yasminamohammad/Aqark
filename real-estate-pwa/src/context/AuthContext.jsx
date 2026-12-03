/* Demo authentication.
   - The role is read from the stored account record after login; the UI never
     lets anyone pick a role, and registration always creates role "User".
   - Sessions expire after inactivity (SESSION_MINUTES) → /session-expired.
   - This only protects the UI. The backend must verify the token and role on
     every request (see src/services/api.js). */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { DEMO_ACCOUNTS } from '../data/demo'
import { storage } from '../services/storage'

const AuthContext = createContext(null)
const SESSION_MINUTES = 30

const loadAccounts = () => storage.get('accounts', null) || DEMO_ACCOUNTS
const publicUser = (a) => (a ? { id: a.id, name: a.name, email: a.email, role: a.role, createdAt: a.createdAt, phone: a.phone || '' } : null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => storage.get('session', null))
  const [expired, setExpired] = useState(false)

  const user = useMemo(() => {
    if (!session) return null
    return publicUser(loadAccounts().find((a) => a.id === session.userId))
  }, [session])

  // expire check + sliding refresh on activity
  useEffect(() => {
    if (!session) return undefined
    const check = () => {
      if (Date.now() > session.expiresAt) { storage.remove('session'); setSession(null); setExpired(true) }
    }
    check()
    const id = setInterval(check, 30_000)
    const touch = () => {
      const next = { ...session, expiresAt: Date.now() + SESSION_MINUTES * 60_000 }
      if (next.expiresAt - session.expiresAt > 60_000) { storage.set('session', next); setSession(next) }
    }
    window.addEventListener('click', touch)
    window.addEventListener('keydown', touch)
    return () => { clearInterval(id); window.removeEventListener('click', touch); window.removeEventListener('keydown', touch) }
  }, [session])

  const start = (account) => {
    const s = { userId: account.id, role: account.role, expiresAt: Date.now() + SESSION_MINUTES * 60_000 }
    storage.set('session', s); setSession(s); setExpired(false)
    return publicUser(account)
  }

  const login = useCallback(async (email, password) => {
    const acc = loadAccounts().find((a) => a.email.toLowerCase() === String(email).trim().toLowerCase())
    if (!acc || acc.password !== password) throw new Error('invalid')
    if (acc.status === 'disabled') throw new Error('disabled')
    return start(acc)
  }, [])

  const register = useCallback(async ({ name, email, password }) => {
    const list = loadAccounts()
    if (list.some((a) => a.email.toLowerCase() === email.toLowerCase())) throw new Error('exists')
    const acc = { id: 'u-' + Date.now(), name, email, password, role: 'User', status: 'active', createdAt: new Date().toISOString() }
    storage.set('accounts', [...list, acc])
    return start(acc)
  }, [])

  const updateProfile = useCallback((patch) => {
    if (!session) return
    // role/email are never editable from the profile form
    const list = loadAccounts().map((a) => (a.id === session.userId ? { ...a, name: patch.name ?? a.name, phone: patch.phone ?? a.phone } : a))
    storage.set('accounts', list)
    setSession({ ...session })
  }, [session])

  const logout = useCallback(() => { storage.remove('session'); setSession(null) }, [])
  const expireNow = useCallback(() => { storage.remove('session'); setSession(null); setExpired(true) }, [])

  const value = useMemo(() => ({
    user, isAuthenticated: !!user, isAdmin: user?.role === 'Admin', expired,
    login, register, logout, updateProfile, expireNow, clearExpired: () => setExpired(false),
  }), [user, expired, login, register, logout, updateProfile, expireNow])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
