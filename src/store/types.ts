import type { Answerer, ModuleId } from '../data/questions'

export type Role = 'client' | 'provider'
export type EntryKind = 'answer' | 'comment' | 'agree' | 'reopen'

/** Every action is an append-only entry, so the history doubles as an audit trail. */
export interface Entry {
  id: string
  question_id: string
  role: Role
  author: string
  kind: EntryKind
  body: string
  value: number | null
  created_at: string
}

export interface CustomQuestion {
  id: string
  module: ModuleId
  text: string
  answer_by: Answerer
  screen?: string | null
  role: Role
  author: string
  created_at: string
}

export interface Snapshot {
  entries: Entry[]
  questions: CustomQuestion[]
}

export interface Backend {
  mode: 'local' | 'supabase'
  load(): Promise<Snapshot>
  addEntry(e: Entry): Promise<void>
  addQuestion(q: CustomQuestion): Promise<void>
  /** Calls back whenever data changes elsewhere (another tab or the other side). */
  subscribe(onChange: () => void): () => void
}
