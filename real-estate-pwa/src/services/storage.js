/* localStorage wrapper. Storage can be unavailable (private mode, SSR):
   every read/write is guarded and falls back to in-memory values. */
const memory = new Map()
const PREFIX = 'aqaar:'

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = window.localStorage.getItem(PREFIX + key)
      return raw == null ? (memory.has(key) ? memory.get(key) : fallback) : JSON.parse(raw)
    } catch {
      return memory.has(key) ? memory.get(key) : fallback
    }
  },
  set(key, value) {
    memory.set(key, value)
    try { window.localStorage.setItem(PREFIX + key, JSON.stringify(value)) } catch { /* ignore */ }
  },
  remove(key) {
    memory.delete(key)
    try { window.localStorage.removeItem(PREFIX + key) } catch { /* ignore */ }
  },
}
