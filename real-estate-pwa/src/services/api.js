/* =====================================================================
   API layer
   ---------------------------------------------------------------------
   No endpoint below is claimed to exist. Each one is PROPOSED and needs a
   backend implementation. Until VITE_API_BASE is set, every call resolves
   with demo data from src/data/demo.js and returns { demo: true }.
   IMPORTANT: role checks in the UI are convenience only. The backend must
   enforce User/Admin permissions and data ownership on every endpoint.
   ===================================================================== */
import {
  PROPERTIES, FX_CURRENT, FX_HISTORY, ADMIN_USERS, ADMIN_RECORDS, DATA_SOURCES, PIPELINE_RUNS,
  PIPELINE_STAGES, AI_MODELS, MODEL_VERSIONS, SERVICES, SYSTEM_LOGS, AUDIT_LOG, DAILY_PROCESSED,
} from '../data/demo'

const ENV = (typeof import.meta !== 'undefined' && import.meta.env) || {}
export const API_BASE = ENV.VITE_API_BASE || ''
export const USE_DEMO = !API_BASE

/** Proposed contract — status: 'proposed' for all until the backend confirms. */
export const ENDPOINTS = {
  login:            { method: 'POST', path: '/api/auth/login', role: 'public', status: 'proposed' },
  register:         { method: 'POST', path: '/api/auth/register', role: 'public', status: 'proposed', note: 'Always creates role=User' },
  me:               { method: 'GET',  path: '/api/auth/me', role: 'User|Admin', status: 'proposed' },
  properties:       { method: 'GET',  path: '/api/properties', role: 'public', status: 'proposed' },
  property:         { method: 'GET',  path: '/api/properties/:id', role: 'public', status: 'proposed' },
  valuation:        { method: 'POST', path: '/api/valuations', role: 'public (unsaved) | User (saved)', status: 'proposed' },
  myValuations:     { method: 'GET',  path: '/api/me/valuations', role: 'User (owner only)', status: 'proposed' },
  visualSearch:     { method: 'POST', path: '/api/visual-search', role: 'User', status: 'proposed' },
  assistant:        { method: 'POST', path: '/api/assistant/messages', role: 'User (guest: 3 msgs)', status: 'proposed' },
  fxCurrent:        { method: 'GET',  path: '/api/fx/current', role: 'public', status: 'proposed' },
  adminUsers:       { method: 'GET',  path: '/api/admin/users', role: 'Admin', status: 'proposed' },
  adminUserStatus:  { method: 'PATCH', path: '/api/admin/users/:id/status', role: 'Admin', status: 'proposed', note: 'Audit-logged' },
  adminRecords:     { method: 'GET',  path: '/api/admin/records', role: 'Admin', status: 'proposed' },
  adminSources:     { method: 'GET',  path: '/api/admin/sources', role: 'Admin', status: 'proposed' },
  adminPipeline:    { method: 'GET',  path: '/api/admin/pipeline/runs', role: 'Admin', status: 'proposed' },
  adminFx:          { method: 'POST', path: '/api/admin/fx', role: 'Admin', status: 'proposed', note: 'Planned only' },
  adminModels:      { method: 'GET',  path: '/api/admin/models', role: 'Admin', status: 'proposed' },
  adminLogs:        { method: 'GET',  path: '/api/admin/logs', role: 'Admin', status: 'proposed' },
  adminAudit:       { method: 'GET',  path: '/api/admin/audit', role: 'Admin', status: 'proposed', note: 'Only if backend supports audit log' },
}

async function request(name, { params = {}, body, token } = {}) {
  const ep = ENDPOINTS[name]
  let path = ep.path
  for (const [k, v] of Object.entries(params)) path = path.replace(':' + k, encodeURIComponent(v))
  const res = await fetch(API_BASE + path, {
    method: ep.method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (res.status === 401) throw Object.assign(new Error('unauthorized'), { status: 401 })
  if (res.status === 403) throw Object.assign(new Error('forbidden'), { status: 403 })
  if (!res.ok) throw Object.assign(new Error('request failed'), { status: res.status })
  return res.json()
}

const demo = (data) => Promise.resolve({ data, demo: true })

export const api = {
  getProperties: () => (USE_DEMO ? demo(PROPERTIES) : request('properties')),
  getProperty: (id) => (USE_DEMO ? demo(PROPERTIES.find((p) => p.id === id) || null) : request('property', { params: { id } })),
  getFxCurrent: () => (USE_DEMO ? demo(FX_CURRENT) : request('fxCurrent')),
  getFxHistory: () => demo(FX_HISTORY),
  admin: {
    users: () => demo(ADMIN_USERS),
    records: () => demo(ADMIN_RECORDS),
    sources: () => demo(DATA_SOURCES),
    pipeline: () => demo({ stages: PIPELINE_STAGES, runs: PIPELINE_RUNS, daily: DAILY_PROCESSED }),
    models: () => demo({ models: AI_MODELS, versions: MODEL_VERSIONS }),
    monitoring: () => demo({ services: SERVICES, logs: SYSTEM_LOGS }),
    audit: () => demo(AUDIT_LOG),
  },
}
