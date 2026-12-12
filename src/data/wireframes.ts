// Wireframes from the Ops Hub design canvas (draft 1, 2026-12-11), rendered to
// images in public/wireframes/. Each screen carries a generic "what is missing"
// question plus a few specific ones, so both sides can review screen by screen.

import type { Bi } from '../i18n'
import type { Answerer, Question } from './questions'

export type ScreenGroup = 'overview' | 'crew' | 'hq' | 'director' | 'whatsapp' | 'flow'

export interface Screen {
  id: string
  group: ScreenGroup
  title: Bi
  device: 'tablet' | 'laptop' | 'phone' | 'canvas'
  summary: Bi
  /** Where to see it working in the live demo. */
  demo?: string
  questions: { id: string; text: Bi; answerBy: Answerer }[]
}

export const SCREEN_GROUPS: { id: ScreenGroup; label: Bi }[] = [
  { id: 'overview', label: { id: 'Ringkasan', en: 'Overview' } },
  { id: 'crew', label: { id: 'Kru · tablet kapal', en: 'Crew · vessel tablet' } },
  { id: 'hq', label: { id: 'Kantor pusat · laptop', en: 'Head office · laptop' } },
  { id: 'director', label: { id: 'Direksi · ponsel', en: 'Directors · phone' } },
  { id: 'whatsapp', label: { id: 'WhatsApp', en: 'WhatsApp' } },
  { id: 'flow', label: { id: 'Konsep alur', en: 'Flow concepts' } },
]

export const SCREENS: Screen[] = [
  {
    id: 'Main',
    group: 'overview',
    device: 'canvas',
    title: { id: 'Ringkasan dan gaya visual', en: 'Overview and visual style' },
    summary: {
      id: 'Gambaran Ops Hub, peran pengguna, dan gaya visual yang diambil dari bsmlines.com.',
      en: 'Ops Hub at a glance, the user roles, and the visual style taken from bsmlines.com.',
    },
    questions: [
      {
        id: 'style',
        answerBy: 'client',
        text: {
          id: 'Apakah warna dan huruf (navy, biru, emas; Oswald) sesuai identitas BSML, atau ada panduan merek resmi?',
          en: 'Do the colours and fonts (navy, blue, gold; Oswald) match BSML\'s identity, or is there an official brand guide?',
        },
      },
    ],
  },
  {
    id: 'Crew-Home',
    group: 'crew',
    device: 'tablet',
    title: { id: 'Beranda tablet kru', en: 'Crew tablet home' },
    summary: {
      id: 'Tugas hari ini untuk Nakhoda dan KKM, ROB dan muatan, aksi cepat, dan status sinkron saat tanpa sinyal.',
      en: 'Today\'s tasks for the Master and Chief Engineer, ROB and cargo, quick actions, and sync status when offline.',
    },
    questions: [
      {
        id: 'tasks',
        answerBy: 'client',
        text: {
          id: 'Tugas apa lagi yang harus muncul di beranda kru (mis. checklist keselamatan, serah terima jaga, latihan)?',
          en: 'What other tasks should appear on the crew home (e.g. safety checklists, watch handover, drills)?',
        },
      },
      {
        id: 'users',
        answerBy: 'client',
        text: {
          id: 'Siapa saja yang memakai tablet: hanya Nakhoda dan KKM, atau juga mualim dan masinis?',
          en: 'Who uses the tablet: only the Master and Chief Engineer, or officers and engineers too?',
        },
      },
    ],
  },
  {
    id: 'Crew-NoonReport',
    group: 'crew',
    device: 'tablet',
    title: { id: 'Laporan siang', en: 'Noon report' },
    summary: {
      id: 'Posisi, aktivitas, BBM terpakai, ROB dan jam mesin; foto meter tangki dibaca otomatis.',
      en: 'Position, activity, fuel used, ROB and engine hours; tank gauge photos read automatically.',
    },
    demo: 'fuel',
    questions: [
      {
        id: 'fields',
        answerBy: 'client',
        text: {
          id: 'Kolom apa di formulir laporan siang kertas yang belum ada di layar ini? Mohon lampirkan contoh formulirnya.',
          en: 'Which fields on today\'s paper noon report are missing from this screen? Please share a sample form.',
        },
      },
      {
        id: 'time',
        answerBy: 'client',
        text: {
          id: 'Jam berapa laporan siang wajib dikirim, dan apakah ada laporan lain (pagi, kedatangan, keberangkatan)?',
          en: 'When must the noon report be sent, and are there other reports (morning, arrival, departure)?',
        },
      },
    ],
  },
  {
    id: 'Crew-Requisition',
    group: 'crew',
    device: 'tablet',
    title: { id: 'Minta suku cadang', en: 'Request spare parts' },
    summary: {
      id: 'Pilih barang dari stok kapal, foto barang rusak, simpan tanpa sinyal dan kirim saat ada sinyal.',
      en: 'Pick items from the vessel\'s stock, photograph the damaged part, save offline and send when signal returns.',
    },
    demo: 'procurement',
    questions: [
      {
        id: 'offlist',
        answerBy: 'client',
        text: {
          id: 'Bolehkah kru meminta barang yang tidak ada di daftar stok kapal? Siapa yang menambah barang baru ke daftar?',
          en: 'May the crew request items that are not on the vessel stock list? Who adds new items to the list?',
        },
      },
    ],
  },
  {
    id: 'Crew-ProofInstall',
    group: 'crew',
    device: 'tablet',
    title: { id: 'Bukti pemasangan', en: 'Proof of installation' },
    summary: {
      id: 'Foto barang lama dan baru, nomor seri, jam kerja mesin, dan saksi Nakhoda untuk menutup pembelian.',
      en: 'Old and new part photos, serial number, engine hours, and the Master as witness to close a purchase.',
    },
    demo: 'procurement',
    questions: [
      {
        id: 'burden',
        answerBy: 'client',
        text: {
          id: 'Apakah lima bukti ini terlalu berat untuk kru? Mana yang wajib dan mana yang boleh dilewati?',
          en: 'Are these five proofs too much for the crew? Which are mandatory and which can be skipped?',
        },
      },
    ],
  },
  {
    id: 'HQ-Ops',
    group: 'hq',
    device: 'laptop',
    title: { id: 'Beranda operasional', en: 'Operations home' },
    summary: {
      id: 'Angka utama, peta armada (Google Maps, Kalimantan dan Sulawesi), draf Statement of Facts, dan daftar masalah.',
      en: 'Key figures, fleet map (Google Maps, Kalimantan and Sulawesi), Statement of Facts drafts, and the exceptions list.',
    },
    demo: 'fuel',
    questions: [
      {
        id: 'kpis',
        answerBy: 'client',
        text: {
          id: 'Angka apa yang paling penting dilihat tim operasional setiap pagi?',
          en: 'Which figures matter most to the operations team every morning?',
        },
      },
      {
        id: 'ais',
        answerBy: 'client',
        text: {
          id: 'Apakah posisi AIS tiap beberapa menit cukup, dan apakah BSML sudah berlangganan penyedia data AIS?',
          en: 'Is an AIS position every few minutes enough, and does BSML already subscribe to an AIS data provider?',
        },
      },
    ],
  },
  {
    id: 'HQ-Procurement',
    group: 'hq',
    device: 'laptop',
    title: { id: 'Bandingkan penawaran dan PO', en: 'Compare quotes and PO' },
    summary: {
      id: 'Penawaran vendor berdampingan: harga, ongkos kirim, waktu kirim dibanding ETA kapal; lalu ajukan PO.',
      en: 'Vendor quotes side by side: price, shipping, lead time vs vessel ETA; then raise the PO.',
    },
    demo: 'procurement',
    questions: [
      {
        id: 'criteria',
        answerBy: 'client',
        text: {
          id: 'Selain harga, apa yang dipakai untuk memilih vendor (garansi, riwayat, termin bayar, keaslian barang)?',
          en: 'Besides price, what decides the vendor (warranty, track record, payment terms, genuine parts)?',
        },
      },
    ],
  },
  {
    id: 'HQ-UsageProof',
    group: 'hq',
    device: 'laptop',
    title: { id: 'Bukti pemakaian barang', en: 'Parts usage proof' },
    summary: {
      id: 'Daftar barang yang sudah diterima tetapi belum ada bukti pemasangan, dengan tanda lewat batas waktu.',
      en: 'Parts received but not yet proven installed, with overdue flags.',
    },
    demo: 'procurement',
    questions: [
      {
        id: 'reviewer',
        answerBy: 'client',
        text: {
          id: 'Siapa di kantor pusat yang memeriksa bukti pemakaian, dan seberapa sering?',
          en: 'Who at head office reviews usage proof, and how often?',
        },
      },
    ],
  },
  {
    id: 'Director-Home',
    group: 'director',
    device: 'phone',
    title: { id: 'Kokpit direksi', en: 'Director cockpit' },
    summary: {
      id: 'KPI armada, BBM dan pengadaan di ponsel, plus kotak persetujuan.',
      en: 'Fleet, fuel and procurement KPIs on the phone, plus the approvals inbox.',
    },
    demo: 'fuel',
    questions: [
      {
        id: 'kpis',
        answerBy: 'client',
        text: {
          id: 'KPI apa yang direksi ingin lihat pertama kali saat membuka ponsel?',
          en: 'Which KPIs do directors want to see first when they open the app?',
        },
      },
    ],
  },
  {
    id: 'Director-Approval',
    group: 'director',
    device: 'phone',
    title: { id: 'Setujui PO', en: 'Approve PO' },
    summary: {
      id: 'Ringkasan PO dengan penawaran pembanding dan foto kerusakan; setujui atau tolak dalam satu ketukan.',
      en: 'PO summary with competing quotes and the damage photo; approve or reject in one tap.',
    },
    demo: 'procurement',
    questions: [
      {
        id: 'info',
        answerBy: 'client',
        text: {
          id: 'Informasi apa yang wajib terlihat sebelum direksi menyetujui PO?',
          en: 'What must a director see before approving a PO?',
        },
      },
    ],
  },
  {
    id: 'WA-Overview',
    group: 'whatsapp',
    device: 'canvas',
    title: { id: 'Cara WhatsApp terhubung ke Ops Hub', en: 'How WhatsApp connects to Ops Hub' },
    summary: {
      id: 'Siapa menerima pesan apa lewat WhatsApp Business, dan tautan mana yang membuka aplikasi.',
      en: 'Who gets which message over WhatsApp Business, and which links open the app.',
    },
    questions: [
      {
        id: 'number',
        answerBy: 'client',
        text: {
          id: 'Nomor WhatsApp Business mana yang dipakai: nomor baru atau nomor kantor yang sudah ada?',
          en: 'Which WhatsApp Business number should be used: a new one or the existing office number?',
        },
      },
    ],
  },
  {
    id: 'WA-Director',
    group: 'whatsapp',
    device: 'phone',
    title: { id: 'Direksi setujui PO lewat WhatsApp', en: 'Director approves PO via WhatsApp' },
    summary: {
      id: 'Pesan persetujuan dengan ringkasan dan tombol; keputusan tercatat di jejak audit.',
      en: 'Approval message with a summary and buttons; the decision is recorded in the audit trail.',
    },
    demo: 'procurement',
    questions: [
      {
        id: 'pin',
        answerBy: 'both',
        text: {
          id: 'Cukup satu ketukan di WhatsApp, atau direksi harus membuka aplikasi dan memasukkan PIN untuk menyetujui?',
          en: 'Is one tap in WhatsApp enough, or must directors open the app and enter a PIN to approve?',
        },
      },
    ],
  },
  {
    id: 'WA-Crew',
    group: 'whatsapp',
    device: 'phone',
    title: { id: 'Kru kirim foto BDN', en: 'Crew sends BDN photo' },
    summary: {
      id: 'Cadangan bila tablet tidak bisa dipakai: kru mengirim foto BDN lewat WhatsApp dan sistem membacanya.',
      en: 'Fallback when the tablet is unavailable: crew send the BDN photo over WhatsApp and the system reads it.',
    },
    demo: 'fuel',
    questions: [
      {
        id: 'fallback',
        answerBy: 'client',
        text: {
          id: 'Bolehkah kru mengirim dokumen lewat WhatsApp pribadi bila tablet rusak? Siapa yang memverifikasi?',
          en: 'May crew send documents from personal WhatsApp if the tablet breaks? Who verifies them?',
        },
      },
    ],
  },
  {
    id: 'WA-Agent',
    group: 'whatsapp',
    device: 'phone',
    title: { id: 'Agen unggah DO', en: 'Agent uploads DO' },
    summary: {
      id: 'Agen pelabuhan mengunggah DO bertanda tangan lewat tautan sekali pakai, tanpa akun.',
      en: 'The port agent uploads the signed DO through a single-use link, no account needed.',
    },
    demo: 'procurement',
    questions: [
      {
        id: 'agents',
        answerBy: 'client',
        text: {
          id: 'Apakah agen pelabuhan bersedia memakai tautan ini? Siapa agen utama di tiap pelabuhan?',
          en: 'Will port agents use this link? Who is the main agent at each port?',
        },
      },
    ],
  },
  {
    id: 'Flow-Procurement',
    group: 'flow',
    device: 'canvas',
    title: { id: 'Alur pengadaan', en: 'Procurement flow' },
    summary: {
      id: 'Sebelas langkah dari permintaan kru sampai pembayaran, lima pihak, dengan bukti pemasangan sebagai syarat selesai.',
      en: 'Eleven steps from crew request to payment across five parties, closed only by proof of installation.',
    },
    demo: 'procurement',
    questions: [
      {
        id: 'steps',
        answerBy: 'both',
        text: {
          id: 'Apakah urutan ini sesuai cara kerja sekarang? Langkah atau pihak mana yang hilang?',
          en: 'Does this sequence match how work is done today? Which steps or parties are missing?',
        },
      },
    ],
  },
  {
    id: 'Flow-Fuel',
    group: 'flow',
    device: 'canvas',
    title: { id: 'Alur BBM', en: 'Fuel flow' },
    summary: {
      id: 'Dari rencana bunker, BDN dan sounding, laporan siang dan sensor, sampai rekonsiliasi ke HAF.',
      en: 'From bunker plan, BDN and soundings, noon reports and sensors, to reconciliation in HAF.',
    },
    demo: 'fuel',
    questions: [
      {
        id: 'steps',
        answerBy: 'client',
        text: {
          id: 'Apakah alur BBM ini sesuai? Siapa yang memesan bunker sekarang dan bagaimana harganya disepakati?',
          en: 'Is this fuel flow right? Who orders bunkers today and how is the price agreed?',
        },
      },
    ],
  },
]

const MISSING: Bi = {
  id: 'Ada yang kurang, salah, atau konteks yang hilang di layar ini?',
  en: 'Is anything missing, wrong, or lacking context on this screen?',
}

/** Flattened into the shared question bank under the "Screens & wireframes" module. */
export const SCREEN_QUESTIONS: Question[] = SCREENS.flatMap((s) => [
  {
    id: `screen-${s.id}-missing`,
    module: 'screens' as const,
    screen: s.id,
    answerBy: 'both' as const,
    priority: 'normal' as const,
    text: MISSING,
  },
  ...s.questions.map((q) => ({
    id: `screen-${s.id}-${q.id}`,
    module: 'screens' as const,
    screen: s.id,
    answerBy: q.answerBy,
    priority: 'normal' as const,
    text: q.text,
  })),
])

export const screenTitle = (id: string) => SCREENS.find((s) => s.id === id)?.title
