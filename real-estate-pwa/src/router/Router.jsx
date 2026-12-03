/* Minimal client-side router (History API) — no extra dependency.
   If the project later adds react-router, these helpers map 1:1:
   Link -> <Link>, useRouter().navigate -> useNavigate(), matchPath -> matchPath. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const RouterContext = createContext(null)

const currentLocation = () =>
  typeof window === 'undefined' ? '/' : window.location.pathname + window.location.search

export function RouterProvider({ children, initialPath }) {
  const [location, setLocation] = useState(initialPath || currentLocation())

  useEffect(() => {
    const onPop = () => setLocation(currentLocation())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = useCallback((to, options = {}) => {
    if (typeof window !== 'undefined') {
      if (options.replace) window.history.replaceState(null, '', to)
      else window.history.pushState(null, '', to)
      window.scrollTo(0, 0)
    }
    setLocation(to)
  }, [])

  const value = useMemo(() => {
    const [pathname, search = ''] = location.split('?')
    const query = Object.fromEntries(new URLSearchParams(search))
    return { location, pathname: pathname || '/', query, navigate }
  }, [location, navigate])

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

export function useRouter() {
  const ctx = useContext(RouterContext)
  if (!ctx) throw new Error('useRouter must be used inside <RouterProvider>')
  return ctx
}

export function Link({ to, children, onClick, replace, ...rest }) {
  const { navigate } = useRouter()
  const handle = (e) => {
    if (onClick) onClick(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || rest.target === '_blank') return
    e.preventDefault()
    navigate(to, { replace })
  }
  return (
    <a href={to} onClick={handle} {...rest}>
      {children}
    </a>
  )
}

/** matchPath('/properties/:id', '/properties/12') -> { id: '12' } | null */
export function matchPath(pattern, pathname) {
  const p = pattern.split('/').filter(Boolean)
  const s = pathname.split('/').filter(Boolean)
  if (p.length !== s.length) return null
  const params = {}
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(s[i])
    else if (p[i] !== s[i]) return null
  }
  return params
}

export function Redirect({ to }) {
  const { navigate } = useRouter()
  useEffect(() => { navigate(to, { replace: true }) }, [navigate, to])
  return null
}
