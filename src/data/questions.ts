// Seed question bank. Taken from the open assumptions and questions in the
// Ops Hub architecture doc and the procurement / fuel wireframe flows.
// Add, edit or remove questions here; ids must stay stable once answers exist.

import type { Bi } from '../i18n'

export type ModuleId = 'scope' | 'procurement' | 'fuel' | 'approval' | 'fleet' | 'tech' | 'pilot' | 'screens'
export type Answerer = 'client' | 'provider' | 'both'
export type ParamKey =
  | 'approvalThreshold'
  | 'minQuotes'
  | 'proofDays'
  | 'holdDays'
  | 'bunkerShortPct'
  | 'dailyVariancePct'

export interface Question {
  id: string
  module: ModuleId
  text: Bi
  /** The current working assumption, shown as context. */
  assumption?: Bi
  answerBy: Answerer
  priority: 'high' | 'normal'
  /** When set, a numeric answer drives this parameter in the live demo. */
  param?: { key: ParamKey; unit: Bi; default: number }
  custom?: boolean
  /** Wireframe screen id, for questions about one screen. */
  screen?: string
}

export const MODULES: { id: ModuleId; label: Bi }[] = [
  { id: 'scope', label: { id: 'Ruang lingkup & HAF', en: 'Scope & HAF' } },
  { id: 'procurement', label: { id: 'Pengadaan', en: 'Procurement' } },
  { id: 'fuel', label: { id: 'BBM & bunker', en: 'Fuel & bunkering' } },
  { id: 'approval', label: { id: 'Persetujuan & audit', en: 'Approvals & audit' } },
  { id: 'fleet', label: { id: 'Kapal, kru & perangkat', en: 'Vessels, crew & devices' } },
  { id: 'tech', label: { id: 'Teknis & komersial', en: 'Technical & commercial' } },
  { id: 'pilot', label: { id: 'Pilot & keberhasilan', en: 'Pilot & success' } },
  { id: 'screens', label: { id: 'Layar & wireframe', en: 'Screens & wireframes' } },
]

export const QUESTIONS: Question[] = [
  // ── Scope & HAF ────────────────────────────────────────────
  {
    id: 'scope-haf-keep',
    module: 'scope',
    priority: 'high',
    answerBy: 'client',
    text: {
      id: 'Apakah HAF Maritime ERP tetap menjadi sistem pencatatan untuk akuntansi, penggajian dan HR?',
      en: 'Does HAF Maritime ERP stay the book of record for accounting, payroll and HR?',
    },
    assumption: {
      id: 'Ya. Ops Hub mengambil alih alur kerja operasional dan hanya mengirim transaksi yang sudah disetujui ke HAF.',
      en: 'Yes. Ops Hub takes over operational workflows and only sends approved transactions to HAF.',
    },
  },
  {
    id: 'scope-haf-api',
    module: 'scope',
    priority: 'high',
    answerBy: 'client',
    text: {
      id: 'Apakah HAF punya API, dan apakah PT Pelaut Naavee mau mendukung integrasi?',
      en: 'Does HAF expose an API, and will PT Pelaut Naavee support an integration?',
    },
    assumption: {
      id: 'Belum diketahui. Ini risiko terbesar proyek.',
      en: 'Unknown. This is the biggest risk in the project.',
    },
  },
  {
    id: 'scope-haf-file',
    module: 'scope',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Jika HAF tidak punya API, apakah tim Keuangan menerima pertukaran file harian (CSV/Excel) untuk impor ke HAF?',
      en: 'If HAF has no API, will Finance accept a daily file exchange (CSV/Excel) imported into HAF?',
    },
    assumption: {
      id: 'Ya, sebagai cara awal. API menjadi peningkatan berikutnya.',
      en: 'Yes, as the starting point. An API becomes a later upgrade.',
    },
  },
  {
    id: 'scope-overhaul',
    module: 'scope',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Apakah "perombakan total" berarti HAF akan dihentikan suatu hari nanti?',
      en: 'Does "complete overhaul" mean HAF will eventually be retired?',
    },
    assumption: {
      id: 'Tidak. HAF adalah aset tercatat Rp 2,5 M dan sudah dikenal auditor.',
      en: 'No. HAF is a Rp 2.5B booked asset and the auditors know it.',
    },
  },
  {
    id: 'scope-poc-modules',
    module: 'scope',
    priority: 'high',
    answerBy: 'both',
    text: {
      id: 'Apakah PoC cukup mencakup tiga alur: laporan siang + BBM, permintaan barang sampai PO, dan kokpit direksi?',
      en: 'Is the PoC scope right: noon report + fuel, requisition to PO, and the management cockpit?',
    },
    assumption: {
      id: 'Ya. Ketiganya menyentuh dua biaya terbesar BSML: BBM dan pengadaan.',
      en: 'Yes. Together they cover BSML\'s two biggest costs: fuel and procurement.',
    },
  },

  // ── Procurement ────────────────────────────────────────────
  {
    id: 'proc-threshold',
    module: 'procurement',
    priority: 'high',
    answerBy: 'client',
    param: { key: 'approvalThreshold', unit: { id: 'Rp juta', en: 'Rp million' }, default: 25 },
    text: {
      id: 'Berapa batas nilai PO yang cukup disetujui Direktur Armada saja?',
      en: 'Up to what PO value can the Fleet Director approve alone?',
    },
    assumption: {
      id: 'Sampai Rp 25 juta: Direktur Armada. Di atas itu: ditambah Direktur Keuangan.',
      en: 'Up to Rp 25 million: Fleet Director. Above that: Finance Director as well.',
    },
  },
  {
    id: 'proc-min-quotes',
    module: 'procurement',
    priority: 'normal',
    answerBy: 'client',
    param: { key: 'minQuotes', unit: { id: 'penawaran', en: 'quotes' }, default: 3 },
    text: {
      id: 'Berapa minimal penawaran vendor untuk setiap RFQ?',
      en: 'How many vendor quotes are required per RFQ?',
    },
    assumption: { id: '3 penawaran.', en: '3 quotes.' },
  },
  {
    id: 'proc-emergency',
    module: 'procurement',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Untuk barang darurat, bolehkah cukup 1 penawaran asalkan direksi menyetujui lewat Telegram dan alasannya dicatat?',
      en: 'For emergency parts, is one quote acceptable if a director approves via Telegram and the reason is recorded?',
    },
    assumption: { id: 'Ya.', en: 'Yes.' },
  },
  {
    id: 'proc-proof-days',
    module: 'procurement',
    priority: 'high',
    answerBy: 'client',
    param: { key: 'proofDays', unit: { id: 'hari', en: 'days' }, default: 7 },
    text: {
      id: 'Dalam berapa hari setelah barang diterima, kru wajib mengunggah bukti pemasangan?',
      en: 'Within how many days of receipt must the crew upload proof of installation?',
    },
    assumption: {
      id: '7 hari. Lewat dari itu ditandai ke kantor pusat.',
      en: '7 days. After that it is flagged to HQ.',
    },
  },
  {
    id: 'proc-hold-days',
    module: 'procurement',
    priority: 'normal',
    answerBy: 'client',
    param: { key: 'holdDays', unit: { id: 'hari', en: 'days' }, default: 14 },
    text: {
      id: 'Setelah berapa hari tanpa bukti pemasangan, permintaan barang yang sama dari kapal itu ditahan?',
      en: 'After how many days without proof of installation are new requests for the same item from that vessel held?',
    },
    assumption: {
      id: '14 hari. Permintaan baru perlu persetujuan direktur.',
      en: '14 days. New requests then need director approval.',
    },
  },
  {
    id: 'proc-proof-evidence',
    module: 'procurement',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Apa yang dihitung sebagai bukti pemasangan? Apakah barang habis pakai (oli, filter) dikecualikan?',
      en: 'What counts as proof of installation? Are consumables (oil, filters) exempt?',
    },
    assumption: {
      id: 'Foto barang lama + baru, nomor seri, jam kerja mesin, dan saksi Nakhoda. Barang habis pakai cukup catatan pemakaian.',
      en: 'Old + new part photos, serial number, engine running hours, and the Master as witness. Consumables need a usage log only.',
    },
  },
  {
    id: 'proc-vendors',
    module: 'procurement',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Di mana daftar vendor disimpan sekarang (HAF, spreadsheet), dan berapa vendor yang aktif?',
      en: 'Where does the vendor list live today (HAF, spreadsheet), and how many vendors are active?',
    },
  },
  {
    id: 'proc-stock',
    module: 'procurement',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Apakah sudah ada daftar stok suku cadang per kapal? Dalam format apa?',
      en: 'Is there an onboard spare-parts stock list per vessel today? In what format?',
    },
  },

  // ── Fuel ───────────────────────────────────────────────────
  {
    id: 'fuel-short',
    module: 'fuel',
    priority: 'high',
    answerBy: 'client',
    param: { key: 'bunkerShortPct', unit: { id: '%', en: '%' }, default: 1 },
    text: {
      id: 'Berapa persen selisih kurang terima saat bunker (BDN vs sounding) yang harus ditandai?',
      en: 'What bunker short-receipt (BDN vs sounding) percentage should be flagged?',
    },
    assumption: { id: 'Di atas 1%.', en: 'Above 1%.' },
  },
  {
    id: 'fuel-daily',
    module: 'fuel',
    priority: 'high',
    answerBy: 'client',
    param: { key: 'dailyVariancePct', unit: { id: '%', en: '%' }, default: 5 },
    text: {
      id: 'Berapa persen konsumsi harian di atas perkiraan yang harus diselidiki?',
      en: 'What daily consumption over expected (in %) should trigger an investigation?',
    },
    assumption: { id: 'Di atas 5%.', en: 'Above 5%.' },
  },
  {
    id: 'fuel-baseline',
    module: 'fuel',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Berapa konsumsi rata-rata per aktivitas (tunda bermuatan, tanpa muatan, standby, di pelabuhan) yang dipakai sekarang?',
      en: 'What average consumption per activity (towing laden, ballast, standby, in port) do you use today?',
    },
  },
  {
    id: 'fuel-sounding',
    module: 'fuel',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Siapa yang melakukan sounding dan seberapa sering? Apakah tabel kalibrasi tangki tersedia?',
      en: 'Who takes tank soundings and how often? Are tank calibration tables available?',
    },
  },
  {
    id: 'fuel-bdn',
    module: 'fuel',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Apakah BDN dari pemasok mencantumkan densitas dan suhu? Siapa pemasok BBM utama?',
      en: 'Do supplier BDNs show density and temperature? Who are the main fuel suppliers?',
    },
  },
  {
    id: 'fuel-claims',
    module: 'fuel',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Siapa yang menutup tanda selisih BBM dan mengajukan klaim ke pemasok?',
      en: 'Who closes a fuel variance flag and raises claims against the supplier?',
    },
    assumption: {
      id: 'Operasional kantor pusat, dengan penjelasan tertulis untuk setiap tanda.',
      en: 'HQ operations, with a written explanation for every flag.',
    },
  },

  // ── Approvals & audit ──────────────────────────────────────
  {
    id: 'appr-matrix',
    module: 'approval',
    priority: 'high',
    answerBy: 'client',
    text: {
      id: 'Siapa menyetujui apa? Mohon batas nilai per jabatan untuk permintaan barang, PO, pembelian BBM dan pembayaran.',
      en: 'Who approves what? Please give spending limits per role for requisitions, POs, fuel purchases and payments.',
    },
  },
  {
    id: 'appr-whatsapp',
    module: 'approval',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Apakah persetujuan lewat tautan Telegram diterima oleh auditor dan Dewan Komisaris?',
      en: 'Are approvals via a Telegram link acceptable to auditors and the Board of Commissioners?',
    },
    assumption: {
      id: 'Ya, karena setiap persetujuan tercatat di jejak audit (siapa, kapan, perangkat).',
      en: 'Yes, because every approval is recorded in the audit trail (who, when, device).',
    },
  },
  {
    id: 'appr-retention',
    module: 'approval',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Berapa lama catatan dan dokumen asli (BDN, DO, faktur) harus disimpan?',
      en: 'How long must records and original documents (BDN, DO, invoices) be kept?',
    },
    assumption: { id: '10 tahun, mengikuti aturan dokumen perusahaan.', en: '10 years, following company document rules.' },
  },

  // ── Vessels, crew & devices ────────────────────────────────
  {
    id: 'fleet-pilot-tugs',
    module: 'fleet',
    priority: 'high',
    answerBy: 'client',
    text: {
      id: 'Dua kapal tunda mana yang dipakai untuk pilot, dan kapan berikutnya sandar di pelabuhan?',
      en: 'Which two tugs host the pilot, and when are they next in port?',
    },
  },
  {
    id: 'fleet-connectivity',
    module: 'fleet',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Koneksi apa yang ada di setiap kapal saat di laut? Apakah paket data satelit masuk anggaran?',
      en: 'What connectivity does each vessel have offshore? Is a satellite data plan in budget?',
    },
    assumption: {
      id: 'Sinyal hanya dekat pantai dan di pelabuhan; aplikasi harus bisa bekerja tanpa sinyal.',
      en: 'Signal only near the coast and in port; the app must work fully offline.',
    },
  },
  {
    id: 'fleet-tablet',
    module: 'fleet',
    priority: 'normal',
    answerBy: 'both',
    text: {
      id: 'Satu tablet Android bersama per kapal dengan PIN pribadi: setuju? Siapa yang membeli perangkatnya?',
      en: 'One shared Android tablet per vessel with personal PINs: agreed? Who buys the devices?',
    },
  },
  {
    id: 'fleet-language',
    module: 'fleet',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Semua layar dalam Bahasa Indonesia dengan pilihan Bahasa Inggris: sudah tepat?',
      en: 'All screens in Bahasa Indonesia with an English toggle: is that right?',
    },
    assumption: { id: 'Ya.', en: 'Yes.' },
  },

  // ── Technical & commercial ─────────────────────────────────
  {
    id: 'tech-hosting',
    module: 'tech',
    priority: 'normal',
    answerBy: 'provider',
    text: {
      id: 'Di mana aplikasi dan data di-hosting, dan bagaimana memenuhi UU PDP (UU 27/2022)?',
      en: 'Where are the app and data hosted, and how does that meet the PDP Law (UU 27/2022)?',
    },
    assumption: {
      id: 'AWS region Jakarta (ap-southeast-3); data tetap di Indonesia.',
      en: 'AWS Jakarta region (ap-southeast-3); data stays in Indonesia.',
    },
  },
  {
    id: 'tech-ai-residency',
    module: 'tech',
    priority: 'normal',
    answerBy: 'both',
    text: {
      id: 'Bolehkah dokumen komersial tanpa data pribadi (BDN, DO, faktur) dibaca oleh layanan AI di luar Indonesia?',
      en: 'May commercial documents with no personal data (BDN, DO, invoices) be read by an AI service outside Indonesia?',
    },
  },
  {
    id: 'tech-pricing',
    module: 'tech',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Model biaya mana yang lebih disukai: langganan bulanan (OpEx) atau biaya pembangunan di depan?',
      en: 'Which cost model is preferred: a monthly subscription (OpEx) or an upfront build fee?',
    },
    assumption: { id: 'Langganan bulanan dengan pilot berbayar.', en: 'Monthly subscription with a paid pilot.' },
  },
  {
    id: 'tech-support',
    module: 'tech',
    priority: 'normal',
    answerBy: 'both',
    text: {
      id: 'Jam layanan dukungan dan waktu respons apa yang diharapkan?',
      en: 'What support hours and response times are expected?',
    },
  },

  // ── Pilot & success ────────────────────────────────────────
  {
    id: 'pilot-success',
    module: 'pilot',
    priority: 'high',
    answerBy: 'both',
    text: {
      id: 'Apakah kriteria keberhasilan PoC ini disepakati?',
      en: 'Are these PoC success criteria agreed?',
    },
    assumption: {
      id: 'Direktur menyetujui PO nyata dari ponsel; kru mengirim laporan siang tanpa sinyal selama seminggu; kokpit menandai selisih BBM yang ditanam dalam sehari.',
      en: 'A director approves a real PO from their phone; crew submit noon reports offline for a week; the cockpit flags a planted fuel variance within a day.',
    },
  },
  {
    id: 'pilot-owner-portal',
    module: 'pilot',
    priority: 'normal',
    answerBy: 'client',
    text: {
      id: 'Apakah pemilik kapal tanker (PT Agile Bina Mitratama) perlu akses portal di fase 2 atau nanti?',
      en: 'Should tanker owners (PT Agile Bina Mitratama) get portal access in phase 2 or later?',
    },
  },
]
