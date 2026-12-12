// localStorage can be missing or throw (sandboxed iframes, private mode).
// Fall back to memory so the app still renders.
const mem = new Map<string, string>()

export const store = {
  get(key: string): string | null {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return mem.get(key) ?? null
    }
  },
  set(key: string, value: string) {
    mem.set(key, value)
    try {
      window.localStorage.setItem(key, value)
    } catch {
      /* memory only */
    }
  },
  remove(key: string) {
    mem.delete(key)
    try {
      window.localStorage.removeItem(key)
    } catch {
      /* memory only */
    }
  },
}
