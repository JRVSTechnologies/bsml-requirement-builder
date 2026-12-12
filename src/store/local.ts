import type { Backend, Snapshot } from './types'

const KEY = 'bsml.qa.v1'
const EVT = 'bsml-qa-change'

function read(): Snapshot {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Snapshot
  } catch {
    /* ignore corrupt data */
  }
  return { entries: [], questions: [] }
}

function write(s: Snapshot) {
  localStorage.setItem(KEY, JSON.stringify(s))
  window.dispatchEvent(new Event(EVT))
}

/** Browser-only storage. Other tabs on the same browser update live via the storage event. */
export const localBackend: Backend = {
  mode: 'local',
  async load() {
    return read()
  },
  async addEntry(e) {
    const s = read()
    s.entries.push(e)
    write(s)
  },
  async addQuestion(q) {
    const s = read()
    s.questions.push(q)
    write(s)
  },
  subscribe(onChange) {
    const onStorage = (ev: StorageEvent) => ev.key === KEY && onChange()
    window.addEventListener('storage', onStorage)
    window.addEventListener(EVT, onChange)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener(EVT, onChange)
    }
  },
}
