import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { store } from '../storage'
import { QUESTIONS, type Answerer, type ModuleId, type ParamKey, type Question } from '../data/questions'
import { SCREEN_QUESTIONS } from '../data/wireframes'
import { localBackend } from './local'
import { makeSupabaseBackend } from './supabase'
import type { Backend, CustomQuestion, Entry, EntryKind, Role, Snapshot } from './types'

export type Status = 'open' | 'discussing' | 'agreed'

export interface User {
  name: string
  role: Role
}

export interface QState {
  status: Status
  entries: Entry[]
  agreed: Record<Role, boolean>
}

export interface ParamValue {
  value: number
  source: 'default' | 'proposed' | 'agreed'
  questionId: string
}

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const backend: Backend = url && key ? makeSupabaseBackend(url, key) : localBackend

function uid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

/** Status is derived from the entry log: any answer or reopen resets agreement. */
export function deriveState(entries: Entry[]): QState {
  let lastReset = ''
  for (const e of entries) if (e.kind === 'answer' || e.kind === 'reopen') lastReset = e.created_at
  const agreed: Record<Role, boolean> = { client: false, provider: false }
  for (const e of entries) if (e.kind === 'agree' && e.created_at >= lastReset) agreed[e.role] = true
  const status: Status =
    agreed.client && agreed.provider ? 'agreed' : entries.some((e) => e.kind !== 'reopen') ? 'discussing' : 'open'
  return { status, entries, agreed }
}

interface Ctx {
  mode: Backend['mode']
  ready: boolean
  error: string | null
  user: User | null
  setUser: (u: User | null) => void
  questions: Question[]
  state: (qid: string) => QState
  params: Record<ParamKey, ParamValue>
  allEntries: Entry[]
  add: (qid: string, kind: EntryKind, body?: string, value?: number | null) => Promise<void>
  addQuestion: (module: ModuleId, text: string, answerBy: Answerer, screen?: string) => Promise<void>
}

const QAContext = createContext<Ctx | null>(null)

export function QAProvider({ children }: { children: ReactNode }) {
  const [snap, setSnap] = useState<Snapshot>({ entries: [], questions: [] })
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [user, setUserState] = useState<User | null>(() => {
    const raw = store.get('bsml.user')
    return raw ? (JSON.parse(raw) as User) : null
  })

  const setUser = (u: User | null) => {
    if (u) store.set('bsml.user', JSON.stringify(u))
    else store.remove('bsml.user')
    setUserState(u)
  }

  const reload = useCallback(() => {
    backend
      .load()
      .then((s) => {
        setSnap(s)
        setError(null)
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setReady(true))
  }, [])

  useEffect(() => {
    reload()
    return backend.subscribe(reload)
  }, [reload])

  const questions = useMemo<Question[]>(
    () => [
      ...QUESTIONS,
      ...SCREEN_QUESTIONS,
      ...snap.questions.map(
        (c: CustomQuestion): Question => ({
          id: c.id,
          module: c.module,
          text: { id: c.text, en: c.text },
          answerBy: c.answer_by,
          priority: 'normal',
          custom: true,
          screen: c.screen ?? undefined,
        }),
      ),
    ],
    [snap.questions],
  )

  const byQ = useMemo(() => {
    const m = new Map<string, Entry[]>()
    for (const e of [...snap.entries].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
      const list = m.get(e.question_id) ?? []
      list.push(e)
      m.set(e.question_id, list)
    }
    return m
  }, [snap.entries])

  const state = useCallback((qid: string) => deriveState(byQ.get(qid) ?? []), [byQ])

  const params = useMemo(() => {
    const out = {} as Record<ParamKey, ParamValue>
    for (const q of QUESTIONS) {
      if (!q.param) continue
      const s = deriveState(byQ.get(q.id) ?? [])
      const withValue = s.entries.filter((e) => e.kind === 'answer' && e.value != null)
      const last = withValue[withValue.length - 1]
      out[q.param.key] = last
        ? { value: last.value as number, source: s.status === 'agreed' ? 'agreed' : 'proposed', questionId: q.id }
        : { value: q.param.default, source: s.status === 'agreed' ? 'agreed' : 'default', questionId: q.id }
    }
    return out
  }, [byQ])

  const add: Ctx['add'] = async (qid, kind, body = '', value = null) => {
    if (!user) return
    const entry: Entry = {
      id: uid(),
      question_id: qid,
      role: user.role,
      author: user.name,
      kind,
      body,
      value,
      created_at: new Date().toISOString(),
    }
    setSnap((s) => ({ ...s, entries: [...s.entries, entry] })) // optimistic
    try {
      await backend.addEntry(entry)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      reload()
    }
  }

  const addQuestion: Ctx['addQuestion'] = async (module, text, answerBy, screen) => {
    if (!user) return
    const q: CustomQuestion = {
      id: 'custom-' + uid(),
      module,
      text,
      answer_by: answerBy,
      screen: screen ?? null,
      role: user.role,
      author: user.name,
      created_at: new Date().toISOString(),
    }
    setSnap((s) => ({ ...s, questions: [...s.questions, q] }))
    try {
      await backend.addQuestion(q)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      reload()
    }
  }

  const value: Ctx = {
    mode: backend.mode,
    ready,
    error,
    user,
    setUser,
    questions,
    state,
    params,
    allEntries: snap.entries,
    add,
    addQuestion,
  }
  return <QAContext.Provider value={value}>{children}</QAContext.Provider>
}

export function useQA() {
  const c = useContext(QAContext)
  if (!c) throw new Error('useQA outside QAProvider')
  return c
}
