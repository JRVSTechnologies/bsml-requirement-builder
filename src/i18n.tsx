import { createContext, useContext, useState, type ReactNode } from 'react'
import { store } from './storage'

export type Lang = 'id' | 'en'
export type Bi = { id: string; en: string }

const DICT = {
  appTitle: { id: 'BSML Ops Hub · Kebutuhan', en: 'BSML Ops Hub · Requirements' },
  navHome: { id: 'Beranda', en: 'Home' },
  navQA: { id: 'Tanya jawab', en: 'Q&A' },
  navWireframes: { id: 'Wireframe', en: 'Wireframes' },
  seeWireframe: { id: 'Lihat wireframe', en: 'See wireframe' },
  wfTitle: { id: 'Wireframe Ops Hub', en: 'Ops Hub wireframes' },
  wfBody: {
    id: 'Draf layar pertama. Periksa tiap layar dan beri tahu apa yang kurang, salah, atau perlu konteks tambahan.',
    en: 'First draft of the screens. Review each one and say what is missing, wrong, or needs more context.',
  },
  wfTryDemo: { id: 'Coba di demo', en: 'Try it in the demo' },
  wfOpen: { id: 'Buka ukuran penuh', en: 'Open full size' },
  wfQuestions: { id: 'Pertanyaan untuk layar ini', en: 'Questions for this screen' },
  wfAddQ: { id: 'Tambah pertanyaan atau catatan', en: 'Add a question or note' },
  wfDraft: { id: 'Draf 1 · 11 Des 2026 · nama kapal dan angka adalah contoh', en: 'Draft 1 · 11 Dec 2026 · vessel names and figures are samples' },
  navDemo: { id: 'Demo langsung', en: 'Live demo' },
  roleClient: { id: 'Klien (BSML)', en: 'Client (BSML)' },
  roleProvider: { id: 'Penyedia', en: 'Provider' },
  signedInAs: { id: 'Masuk sebagai', en: 'Signed in as' },
  change: { id: 'Ganti', en: 'Change' },
  whoAreYou: { id: 'Siapa Anda?', en: 'Who are you?' },
  whoAreYouHint: {
    id: 'Nama dan pihak Anda dicatat pada setiap jawaban dan komentar.',
    en: 'Your name and side are recorded on every answer and comment.',
  },
  yourName: { id: 'Nama Anda', en: 'Your name' },
  yourSide: { id: 'Pihak', en: 'Side' },
  continue: { id: 'Lanjut', en: 'Continue' },
  storageLocal: {
    id: 'Mode lokal: jawaban hanya tersimpan di peramban ini. Hubungkan Supabase agar kedua pihak melihat data yang sama.',
    en: 'Local mode: answers are saved in this browser only. Connect Supabase so both sides see the same data.',
  },
  storageLocalShort: { id: 'Lokal', en: 'Local' },
  storageShared: { id: 'Tersinkron langsung', en: 'Live sync' },

  heroKicker: { id: 'PROYEK OPS HUB', en: 'OPS HUB PROJECT' },
  heroTitle: { id: 'Kebutuhan yang kita sepakati bersama', en: 'Requirements we agree on together' },
  heroBody: {
    id: 'Satu tempat bagi BSML dan penyedia untuk menjawab pertanyaan terbuka, menyepakati asumsi, dan mencoba alur Ops Hub secara langsung.',
    en: 'One place for BSML and the provider to answer open questions, agree on assumptions, and try the Ops Hub flows live.',
  },
  ctaQA: { id: 'Jawab pertanyaan', en: 'Answer questions' },
  ctaDemo: { id: 'Coba demo', en: 'Try the demo' },
  progress: { id: 'Kemajuan', en: 'Progress' },
  byModule: { id: 'Per modul', en: 'By module' },
  waitingClient: { id: 'Menunggu klien', en: 'Waiting on client' },
  waitingProvider: { id: 'Menunggu penyedia', en: 'Waiting on provider' },
  recent: { id: 'Aktivitas terbaru', en: 'Recent activity' },
  noActivity: { id: 'Belum ada aktivitas.', en: 'No activity yet.' },

  stOpen: { id: 'Terbuka', en: 'Open' },
  stDiscussing: { id: 'Dibahas', en: 'Discussing' },
  stAgreed: { id: 'Disepakati', en: 'Agreed' },
  all: { id: 'Semua', en: 'All' },
  search: { id: 'Cari pertanyaan…', en: 'Search questions…' },
  priorityHigh: { id: 'Prioritas', en: 'Priority' },
  answerByClient: { id: 'Dijawab klien', en: 'Client answers' },
  answerByProvider: { id: 'Dijawab penyedia', en: 'Provider answers' },
  answerByBoth: { id: 'Kedua pihak', en: 'Both sides' },
  assumption: { id: 'Asumsi saat ini', en: 'Current assumption' },
  drivesDemo: { id: 'Mengatur demo', en: 'Drives the demo' },
  defaultValue: { id: 'nilai awal', en: 'default' },
  currentValue: { id: 'Nilai dipakai', en: 'Value in use' },
  answer: { id: 'Jawaban', en: 'Answer' },
  comment: { id: 'Komentar', en: 'Comment' },
  writeAnswer: { id: 'Tulis jawaban…', en: 'Write an answer…' },
  writeComment: { id: 'Tulis komentar atau pertanyaan lanjutan…', en: 'Write a comment or follow-up…' },
  value: { id: 'Nilai', en: 'Value' },
  send: { id: 'Kirim', en: 'Send' },
  agreeAssumption: { id: 'Setuju dengan asumsi', en: 'Agree with assumption' },
  agreedBy: { id: 'Setuju', en: 'Agreed' },
  markAgreed: { id: 'Tandai disepakati', en: 'Mark agreed' },
  reopen: { id: 'Buka lagi', en: 'Reopen' },
  noEntries: { id: 'Belum ada jawaban.', en: 'No answers yet.' },
  addQuestion: { id: 'Tambah pertanyaan', en: 'Add question' },
  newQuestionText: { id: 'Pertanyaan baru', en: 'New question' },
  module: { id: 'Modul', en: 'Module' },
  whoAnswers: { id: 'Siapa menjawab', en: 'Who answers' },
  cancel: { id: 'Batal', en: 'Cancel' },
  save: { id: 'Simpan', en: 'Save' },
  export: { id: 'Ekspor', en: 'Export' },
  customTag: { id: 'Ditambahkan', en: 'Added' },
  questions: { id: 'pertanyaan', en: 'questions' },
  agreeHint: {
    id: 'Disepakati otomatis bila kedua pihak setuju.',
    en: 'Becomes agreed automatically when both sides agree.',
  },

  demoTitle: { id: 'Demo Ops Hub', en: 'Ops Hub demo' },
  demoBody: {
    id: 'Jalankan alur dari awal sampai akhir, dari kapal sampai direksi. Ambang batas di samping adalah asumsi untuk didiskusikan.',
    en: 'Run each flow end to end, from the vessel to the directors. The thresholds on the side are assumptions to discuss.',
  },
  wfPoints: { id: 'Poin diskusi untuk layar ini', en: 'Discussion points for this screen' },
  flowProcurement: { id: 'Pengadaan', en: 'Procurement' },
  flowFuel: { id: 'BBM', en: 'Fuel' },
  params: { id: 'Parameter dari Tanya jawab', en: 'Parameters from Q&A' },
  reset: { id: 'Ulangi', en: 'Restart' },
  auditTrail: { id: 'Jejak audit', en: 'Audit trail' },
  actingAs: { id: 'Sebagai', en: 'Acting as' },
  next: { id: 'Lanjut', en: 'Next' },
  done: { id: 'Selesai', en: 'Done' },
  step: { id: 'Langkah', en: 'Step' },
  linkToQ: { id: 'Lihat pertanyaan', en: 'See question' },
} satisfies Record<string, Bi>

export type DictKey = keyof typeof DICT

interface Ctx {
  lang: Lang
  setLang: (l: Lang) => void
  t: (k: DictKey) => string
  b: (v: Bi | undefined) => string
}

const LangContext = createContext<Ctx | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (store.get('bsml.lang') as Lang) || 'id')
  const setLang = (l: Lang) => {
    store.set('bsml.lang', l)
    document.documentElement.lang = l
    setLangState(l)
  }
  const value: Ctx = {
    lang,
    setLang,
    t: (k) => DICT[k][lang],
    b: (v) => (v ? v[lang] || v.id : ''),
  }
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const c = useContext(LangContext)
  if (!c) throw new Error('useLang outside LangProvider')
  return c
}
