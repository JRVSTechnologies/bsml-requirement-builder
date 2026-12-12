import { createClient } from '@supabase/supabase-js'
import type { Backend, CustomQuestion, Entry } from './types'

export function makeSupabaseBackend(url: string, key: string): Backend {
  const sb = createClient(url, key)
  return {
    mode: 'supabase',
    async load() {
      const [e, q] = await Promise.all([
        sb.from('qa_entries').select('*').order('created_at'),
        sb.from('qa_questions').select('*').order('created_at'),
      ])
      if (e.error) throw e.error
      if (q.error) throw q.error
      return { entries: e.data as Entry[], questions: q.data as CustomQuestion[] }
    },
    async addEntry(entry) {
      const { error } = await sb.from('qa_entries').insert(entry)
      if (error) throw error
    },
    async addQuestion(question) {
      const { error } = await sb.from('qa_questions').insert(question)
      if (error) throw error
    },
    subscribe(onChange) {
      const ch = sb
        .channel('qa')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'qa_entries' }, onChange)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'qa_questions' }, onChange)
        .subscribe()
      return () => {
        sb.removeChannel(ch)
      }
    },
  }
}
