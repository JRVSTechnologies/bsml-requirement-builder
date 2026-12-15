import { useLang, type Bi } from '../i18n'
import { go } from '../App'

// The big picture: what hurts today, what Ops Hub could do about it, who uses
// it, and what we want to talk through. Content is a proposal for discussion.

type Pain = {
  id: string
  title: Bi
  today: Bi
  idea: Bi
  screen: string
  demo?: 'procurement' | 'fuel'
}

const PAINS: Pain[] = [
  {
    id: 'proc',
    title: { id: 'Pengadaan suku cadang', en: 'Parts procurement' },
    today: {
      id: 'Permintaan lewat foto WhatsApp, diketik ulang, persetujuan PO manual, dan barang yang dibeli belum tentu dipasang.',
      en: 'Requests arrive as WhatsApp photos, get re-typed, POs are approved by hand, and bought parts are not always installed.',
    },
    idea: {
      id: 'Permintaan dari tablet kapal, RFQ dan persetujuan berjenjang, lalu bukti pemasangan foto untuk menutup setiap pembelian.',
      en: 'Requests from the vessel tablet, RFQ and tiered approval, then photo proof of installation to close every purchase.',
    },
    screen: 'Flow-Procurement',
    demo: 'procurement',
  },
  {
    id: 'fuel',
    title: { id: 'BBM dan bunker', en: 'Fuel and bunkering' },
    today: {
      id: 'BDN kertas, noon report manual, sounding, dan rekonsiliasi yang terlambat membuat kebocoran sulit terlihat.',
      en: 'Paper BDNs, manual noon reports, soundings and late reconciliation make leakage hard to see.',
    },
    idea: {
      id: 'Foto BDN dan noon report harian di tablet, dibandingkan otomatis dengan konsumsi yang diharapkan, dan selisih langsung ditandai.',
      en: 'BDN photos and daily noon reports on the tablet, compared automatically with expected burn, with variances flagged at once.',
    },
    screen: 'Flow-Fuel',
    demo: 'fuel',
  },
  {
    id: 'fleet',
    title: { id: 'Pergerakan armada', en: 'Fleet movement' },
    today: {
      id: 'AIS menunjukkan posisi tetapi bukan aktivitas; Statement of Facts di kertas memicu sengketa demurrage.',
      en: 'AIS shows position but not activity; paper Statements of Facts lead to demurrage disputes.',
    },
    idea: {
      id: 'Peta armada dengan status kegiatan, dan Statement of Facts digital yang dicatat kru saat kejadian.',
      en: 'A fleet map with activity status, and a digital Statement of Facts logged by the crew as it happens.',
    },
    screen: 'HQ-Ops',
  },
  {
    id: 'mgmt',
    title: { id: 'Visibilitas direksi', en: 'Visibility for directors' },
    today: {
      id: 'Angka penting tersebar di WhatsApp, Excel, dan HAF; persetujuan menunggu direksi ada di kantor.',
      en: 'Key numbers are spread across WhatsApp, Excel and HAF; approvals wait for directors to be in the office.',
    },
    idea: {
      id: 'Ringkasan di ponsel dan persetujuan sekali ketuk, termasuk lewat Telegram, dengan jejak audit lengkap.',
      en: 'A phone summary and one-tap approvals, including through Telegram, with a full audit trail.',
    },
    screen: 'Director-Home',
  },
]

const USERS: { title: Bi; body: Bi; screen: string; device: string }[] = [
  {
    title: { id: 'Kru kapal', en: 'Vessel crew' },
    body: { id: 'Tablet yang tetap jalan tanpa sinyal: permintaan, noon report, bukti pasang.', en: 'A tablet that works offline: requests, noon reports, proof of installation.' },
    screen: 'Crew-Home',
    device: 'tablet',
  },
  {
    title: { id: 'Kantor pusat', en: 'Head office' },
    body: { id: 'Laptop untuk operasi, pengadaan, dan pengecekan pemakaian.', en: 'Laptop for operations, procurement and usage checks.' },
    screen: 'HQ-Procurement',
    device: 'laptop',
  },
  {
    title: { id: 'Direksi', en: 'Directors' },
    body: { id: 'Ponsel untuk ringkasan dan persetujuan cepat.', en: 'Phone for summaries and quick approvals.' },
    screen: 'Director-Approval',
    device: 'phone',
  },
  {
    title: { id: 'Telegram', en: 'Telegram' },
    body: { id: 'Notifikasi dan aksi sederhana di aplikasi yang sudah dipakai semua orang.', en: 'Alerts and simple actions in the app everyone already uses.' },
    screen: 'TG-Overview',
    device: 'phone',
  },
]

const POINTS: Bi[] = [
  { id: 'Masalah mana yang paling mendesak untuk dicoba lebih dulu?', en: 'Which problem is most urgent to pilot first?' },
  { id: 'Siapa saja yang menyetujui pembelian, dan sampai berapa nilainya?', en: 'Who approves purchases, and up to what amount?' },
  { id: 'Apa yang harus tetap di HAF, dan apa yang cukup dikirim ke HAF?', en: 'What must stay in HAF, and what only needs to be sent to HAF?' },
  { id: 'Kapal mana yang cocok untuk uji coba, dan bagaimana sinyal di sana?', en: 'Which vessels suit a pilot, and what is connectivity like there?' },
  { id: 'Seberapa jauh kru siap memakai tablet setiap hari?', en: 'How ready is the crew to use a tablet every day?' },
]

const img = (id: string) => `./wireframes/${id}.webp`

export default function Overview() {
  const { b, lang } = useLang()
  const L = (id: string, en: string) => (lang === 'id' ? id : en)

  return (
    <div className="page">
      <section className="hero ov-hero">
        <div>
          <div className="kicker">{L('GAMBARAN SOLUSI · DRAF UNTUK DISKUSI', 'SOLUTION OVERVIEW · DRAFT FOR DISCUSSION')}</div>
          <h1>{L('Ops Hub untuk BSML', 'Ops Hub for BSML')}</h1>
          <p>
            {L(
              'Satu aplikasi ringan yang menghubungkan kapal, kantor pusat, dan direksi, dan berjalan berdampingan dengan HAF. Lihat layarnya, lalu coba alurnya langsung.',
              'One light app that links vessels, head office and directors, and runs alongside HAF. Look at the screens, then try the flows live.',
            )}
          </p>
          <div className="row">
            <button className="btn primary" onClick={() => go('wireframes')}>
              {L('Lihat wireframe', 'See the wireframes')}
            </button>
            <button className="btn light" onClick={() => go('demo')}>
              ▶ {L('Coba demo langsung', 'Try the live demo')}
            </button>
          </div>
        </div>
        <button className="ov-hero-img" onClick={() => go('wireframes', 'Main')}>
          <img src={img('Main')} alt="" />
        </button>
      </section>

      <h2 className="ov-h">{L('Dari masalah ke solusi', 'From problem to solution')}</h2>
      <section className="ov-pains">
        {PAINS.map((p) => (
          <article key={p.id} className="card ov-pain">
            <a className="ov-thumb" href={'#/wireframes/' + p.screen}>
              <img src={img(p.screen)} alt="" loading="lazy" />
            </a>
            <h3>{b(p.title)}</h3>
            <div className="ov-label today">{L('Hari ini', 'Today')}</div>
            <p>{b(p.today)}</p>
            <div className="ov-label idea">{L('Ide Ops Hub', 'Ops Hub idea')}</div>
            <p>{b(p.idea)}</p>
            <div className="row gap ov-actions">
              <a className="btn ghost small" href={'#/wireframes/' + p.screen}>
                {L('Wireframe', 'Wireframe')} →
              </a>
              {p.demo && (
                <a className="btn primary small" href={'#/demo/' + p.demo}>
                  ▶ {L('Coba alurnya', 'Try the flow')}
                </a>
              )}
            </div>
          </article>
        ))}
      </section>

      <h2 className="ov-h">{L('Siapa yang memakai', 'Who uses it')}</h2>
      <section className="ov-users">
        {USERS.map((u) => (
          <a key={u.screen} className="card ov-user" href={'#/wireframes/' + u.screen}>
            <div className={'ov-user-img ' + u.device}>
              <img src={img(u.screen)} alt="" loading="lazy" />
            </div>
            <h3>{b(u.title)}</h3>
            <p className="muted">{b(u.body)}</p>
          </a>
        ))}
      </section>

      <section className="card ov-points">
        <h3>{L('Poin untuk didiskusikan', 'Points to discuss')}</h3>
        <ol>
          {POINTS.map((p, i) => (
            <li key={i}>{b(p)}</li>
          ))}
        </ol>
        <p className="muted small">
          {L(
            'Semua layar, nama kapal, dan angka di situs ini adalah contoh untuk diskusi, bukan data BSML.',
            'All screens, vessel names and numbers on this site are examples for discussion, not BSML data.',
          )}
        </p>
      </section>
    </div>
  )
}
