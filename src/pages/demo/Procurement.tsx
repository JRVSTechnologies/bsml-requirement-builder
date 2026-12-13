import { QA_ENABLED } from '../../features'
import { useState } from 'react'
import { useLang } from '../../i18n'
import { useQA } from '../../store/qa'
import { Device, FlowShell, ParamTag, rp, type AuditItem, type Lane, type StepDef } from './shared'

const STEPS: StepDef[] = [
  { lane: 'crew', title: { id: 'Minta barang', en: 'Request part' } },
  { lane: 'hq', title: { id: 'Kirim RFQ', en: 'Send RFQ' } },
  { lane: 'vendor', title: { id: 'Penawaran masuk', en: 'Quotes arrive' } },
  { lane: 'hq', title: { id: 'Bandingkan', en: 'Compare' } },
  { lane: 'director', title: { id: 'Setujui PO', en: 'Approve PO' } },
  { lane: 'hq', title: { id: 'Terbitkan PO', en: 'Issue PO' } },
  { lane: 'vendor', title: { id: 'Agen unggah DO', en: 'Agent uploads DO' } },
  { lane: 'crew', title: { id: 'Terima & cek', en: 'Receive & check' } },
  { lane: 'crew', title: { id: 'Bukti pemasangan', en: 'Proof of install' } },
  { lane: 'system', title: { id: 'Cocokkan 3 dokumen', en: '3-way match' } },
  { lane: 'system', title: { id: 'Kirim ke HAF', en: 'Send to HAF' } },
]

const ITEMS = [
  { code: 'S6R2-SWP-IMP', id: 'Impeller pompa air laut S6R2', en: 'S6R2 sea-water pump impeller', stock: 0, base: 4_200_000 },
  { code: 'S6R2-TC-KIT', id: 'Kit perbaikan turbocharger S6R2', en: 'S6R2 turbocharger repair kit', stock: 0, base: 18_500_000 },
  { code: 'CUM-AVR', id: 'AVR generator bantu Cummins', en: 'Cummins aux generator AVR', stock: 1, base: 9_800_000 },
]

const VENDORS = [
  { name: 'PT Samudra Teknik', factor: 1.0, ship: 450_000, days: 3 },
  { name: 'CV Bahari Diesel', factor: 0.92, ship: 900_000, days: 6 },
  { name: 'PT Mitra Marine Parts', factor: 1.08, ship: 300_000, days: 2 },
  { name: 'UD Kalimantan Mesin', factor: 0.97, ship: 650_000, days: 4 },
]

const ETA_DAYS = 4
const START = new Date('2026-12-14T07:30:00+08:00')

interface S {
  cur: number
  reached: number
  clock: Date
  audit: AuditItem[]
  item: number
  qty: number
  reason: string
  photo: boolean
  offline: boolean
  synced: boolean
  emergency: boolean
  vendors: number[]
  chosen: number | null
  approvals: Record<string, boolean>
  poNo: string
  doUploaded: boolean
  received: number
  daysSince: number
  proof: Record<string, boolean>
  invoiceMismatch: boolean
}

const init = (): S => ({
  cur: 0,
  reached: 0,
  clock: START,
  audit: [],
  item: 0,
  qty: 2,
  reason: '',
  photo: false,
  offline: true,
  synced: false,
  emergency: false,
  vendors: [0, 1, 2],
  chosen: null,
  approvals: {},
  poNo: '',
  doUploaded: false,
  received: 0,
  daysSince: 2,
  proof: {},
  invoiceMismatch: false,
})

export default function Procurement() {
  const { lang } = useLang()
  const { params } = useQA()
  const L = (id: string, en: string) => (lang === 'id' ? id : en)
  const [s, setS] = useState<S>(init)

  const threshold = params.approvalThreshold.value * 1_000_000
  const minQuotes = params.minQuotes.value
  const proofDays = params.proofDays.value
  const holdDays = params.holdDays.value

  const item = ITEMS[s.item]
  const quotes = s.vendors.map((vi) => {
    const v = VENDORS[vi]
    const unit = Math.round((item.base * v.factor) / 1000) * 1000
    return { vi, ...v, unit, total: unit * s.qty + v.ship }
  })
  const chosen = quotes.find((q) => q.vi === s.chosen)
  const total = chosen?.total ?? 0
  const approvers = [
    { key: 'fleet', name: 'Muhammad Iqbal', role: L('Dir. Armada & Operasi', 'Fleet & Ops Director') },
    ...(total > threshold ? [{ key: 'fin', name: 'Pramayari H.D.', role: L('Dir. Keuangan', 'Finance Director') }] : []),
  ]
  const allApproved = approvers.every((a) => s.approvals[a.key])
  const proofItems = [
    { k: 'old', l: L('Foto barang lama terpasang', 'Photo of old part in place') },
    { k: 'new', l: L('Foto barang baru terpasang', 'Photo of new part installed') },
    { k: 'serial', l: L('Nomor seri barang baru', 'New part serial number') },
    { k: 'hours', l: L('Jam kerja mesin saat dipasang', 'Engine running hours at install') },
    { k: 'witness', l: L('Disaksikan Nakhoda (PIN)', 'Witnessed by Master (PIN)') },
  ]
  const proofDone = proofItems.every((p) => s.proof[p.k])
  const invoiceQty = s.invoiceMismatch ? s.qty + 1 : s.qty
  const invoiceAmt = chosen ? chosen.unit * invoiceQty + chosen.ship : 0
  const matchOk = invoiceQty === s.received && s.received === s.qty

  const log = (lane: Lane, who: string, what: string, hours = 1, patch: Partial<S> = {}) =>
    setS((p) => {
      const at = new Date(p.clock.getTime() + hours * 3600_000)
      return { ...p, ...patch, clock: at, audit: [...p.audit, { at, lane, who, what }] }
    })
  const advance = (lane: Lane, who: string, what: string, hours = 1, patch: Partial<S> = {}) =>
    log(lane, who, what, hours, {
      ...patch,
      cur: s.cur + 1,
      reached: Math.max(s.reached, s.cur + 1),
    })
  const set = (patch: Partial<S>) => setS((p) => ({ ...p, ...patch }))

  const side = (
    <div className="card">
      <h4>{QA_ENABLED ? L('Parameter dari Tanya jawab', 'Parameters from Q&A') : L('Asumsi untuk didiskusikan', 'Assumptions to discuss')}</h4>
      <div className="param-tags">
        <ParamTag
          label={L('Batas Dir. Armada', 'Fleet Dir. limit')}
          value={rp(threshold)}
          source={params.approvalThreshold.source}
          qid={params.approvalThreshold.questionId}
        />
        <ParamTag label={L('Min. penawaran', 'Min. quotes')} value={String(minQuotes)} source={params.minQuotes.source} qid={params.minQuotes.questionId} />
        <ParamTag label={L('Bukti pasang', 'Proof due')} value={`${proofDays} ${L('hari', 'days')}`} source={params.proofDays.source} qid={params.proofDays.questionId} />
        <ParamTag label={L('Tahan permintaan', 'Hold requests')} value={`${holdDays} ${L('hari', 'days')}`} source={params.holdDays.source} qid={params.holdDays.questionId} />
      </div>
    </div>
  )

  let screen: React.ReactNode = null
  switch (s.cur) {
    case 0:
      screen = (
        <Device kind="tablet">
          <div className="app-bar">TB BSM 03 · KKM Rudi H.</div>
          <h3>{L('Minta suku cadang', 'Request spare part')}</h3>
          <div className="pick-list">
            {ITEMS.map((it, i) => (
              <label key={it.code} className={'pick ' + (s.item === i ? 'on' : '')}>
                <input type="radio" checked={s.item === i} onChange={() => set({ item: i })} />
                <div>
                  <b>{L(it.id, it.en)}</b>
                  <div className="muted small">
                    {it.code} · {L('Stok kapal', 'On board')}: {it.stock}
                  </div>
                </div>
              </label>
            ))}
          </div>
          <div className="row gap wrap">
            <label className="field inline">
              <span>{L('Jumlah', 'Qty')}</span>
              <input type="number" min={1} max={10} value={s.qty} onChange={(e) => set({ qty: Math.max(1, Number(e.target.value)) })} />
            </label>
            <label className="field grow">
              <span>{L('Alasan', 'Reason')}</span>
              <input value={s.reason} placeholder={L('Impeller aus, suhu mesin naik', 'Impeller worn, engine running hot')} onChange={(e) => set({ reason: e.target.value })} />
            </label>
          </div>
          <div className="row gap wrap">
            <button className={'btn ' + (s.photo ? 'success' : 'light')} onClick={() => set({ photo: !s.photo })}>
              📷 {s.photo ? L('Foto terlampir', 'Photo attached') : L('Foto barang rusak', 'Photo of damaged part')}
            </button>
            <label className="toggle">
              <input type="checkbox" checked={s.offline} onChange={(e) => set({ offline: e.target.checked })} />
              {L('Tanpa sinyal (di laut)', 'No signal (at sea)')}
            </label>
            <label className="toggle">
              <input type="checkbox" checked={s.emergency} onChange={(e) => set({ emergency: e.target.checked })} />
              {L('Darurat', 'Emergency')}
            </label>
          </div>
          {s.synced && (
            <div className="sync-badge saved">
              {L('Tersimpan di perangkat. Akan terkirim saat ada sinyal.', 'Saved on device. Will send when signal returns.')}
            </div>
          )}
          <div className="row end">
            {s.offline && !s.synced ? (
              <button
                className="btn primary"
                disabled={!s.photo}
                onClick={() => log('crew', 'Rudi H. (KKM)', L(`Permintaan ${s.qty}× ${item.id} disimpan tanpa sinyal`, `Request ${s.qty}× ${item.en} saved offline`), 0.2, { synced: true })}
              >
                {L('Simpan', 'Save')}
              </button>
            ) : (
              <button
                className="btn primary"
                disabled={!s.photo}
                onClick={() =>
                  advance('crew', 'Rudi H. (KKM)', L(`Permintaan ${s.qty}× ${item.id} terkirim${s.emergency ? ' (darurat)' : ''}`, `Request ${s.qty}× ${item.en} sent${s.emergency ? ' (emergency)' : ''}`), s.offline ? 6 : 0.2)
                }
              >
                {s.offline ? L('Sinyal kembali → kirim', 'Signal back → send') : L('Kirim permintaan', 'Send request')}
              </button>
            )}
          </div>
          {!s.photo && <p className="muted small">{L('Foto wajib sebelum dikirim.', 'A photo is required before sending.')}</p>}
        </Device>
      )
      break
    case 1: {
      const need = s.emergency ? 1 : minQuotes
      screen = (
        <Device kind="laptop">
          <div className="app-bar">{L('Pengadaan · Antrian permintaan', 'Procurement · Request queue')}</div>
          <div className="req-card">
            <b>TB BSM 03</b> · {s.qty}× {L(item.id, item.en)} {s.emergency && <span className="tag orange">{L('Darurat', 'Emergency')}</span>}
            <div className="muted small">{s.reason || L('Impeller aus, suhu mesin naik', 'Impeller worn, engine running hot')} · 📷 1</div>
          </div>
          <div className="info">
            {L('Stok armada lain', 'Other vessels\' stock')}: <b>TB BSM 01: 0 · TB BSM 05: 0</b> → {L('perlu beli', 'must buy')}
          </div>
          <h4>{L('Kirim RFQ ke vendor', 'Send RFQ to vendors')}</h4>
          {VENDORS.map((v, i) => (
            <label key={v.name} className="check">
              <input
                type="checkbox"
                checked={s.vendors.includes(i)}
                onChange={(e) => set({ vendors: e.target.checked ? [...s.vendors, i].sort() : s.vendors.filter((x) => x !== i) })}
              />
              {v.name}
            </label>
          ))}
          <div className="row between">
            <span className={'small ' + (s.vendors.length < need ? 'warn' : 'muted')}>
              {L(`Minimal ${need} vendor`, `At least ${need} vendors`)}
              {s.emergency && L(' (darurat)', ' (emergency)')}
            </span>
            <button
              className="btn primary"
              disabled={s.vendors.length < need}
              onClick={() => advance('hq', 'Dewi (Pengadaan)', L(`RFQ dikirim ke ${s.vendors.length} vendor via Telegram`, `RFQ sent to ${s.vendors.length} vendors via Telegram`), 2)}
            >
              {L('Kirim RFQ', 'Send RFQ')}
            </button>
          </div>
        </Device>
      )
      break
    }
    case 2:
      screen = (
        <Device kind="phone">
          <div className="wa-head">Telegram · Ops Hub BSML</div>
          {quotes.map((q) => (
            <div key={q.vi} className="wa-msg in">
              <b>{q.name}</b>
              <div>📄 penawaran.pdf</div>
              <div className="extract">
                {L('Dibaca otomatis', 'Read automatically')}: {rp(q.unit)}/unit · {L('kirim', 'ship')} {rp(q.ship)} · {q.days} {L('hari', 'days')}
              </div>
            </div>
          ))}
          <button
            className="btn primary block"
            onClick={() => advance('vendor', L(`${quotes.length} vendor`, `${quotes.length} vendors`), L(`${quotes.length} penawaran diterima dan dibaca otomatis`, `${quotes.length} quotes received and read automatically`), 20)}
          >
            {L('Lanjut ke perbandingan', 'Go to comparison')}
          </button>
        </Device>
      )
      break
    case 3:
      screen = (
        <Device kind="laptop">
          <div className="app-bar">{L('Bandingkan penawaran', 'Compare quotes')} · ETA TB BSM 03 Samarinda: {ETA_DAYS} {L('hari', 'days')}</div>
          <table className="tbl">
            <thead>
              <tr>
                <th></th>
                <th>Vendor</th>
                <th>{L('Harga/unit', 'Unit price')}</th>
                <th>{L('Ongkir', 'Shipping')}</th>
                <th>{L('Waktu kirim', 'Lead time')}</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((q) => {
                const cheapest = Math.min(...quotes.map((x) => x.total)) === q.total
                return (
                  <tr key={q.vi} className={s.chosen === q.vi ? 'sel' : ''} onClick={() => set({ chosen: q.vi })}>
                    <td>
                      <input type="radio" checked={s.chosen === q.vi} onChange={() => set({ chosen: q.vi })} />
                    </td>
                    <td>
                      {q.name} {cheapest && <span className="tag gold">{L('Termurah', 'Cheapest')}</span>}
                    </td>
                    <td>{rp(q.unit)}</td>
                    <td>{rp(q.ship)}</td>
                    <td className={q.days > ETA_DAYS ? 'warn' : ''}>
                      {q.days} {L('hari', 'days')} {q.days > ETA_DAYS && '⚠'}
                    </td>
                    <td>
                      <b>{rp(q.total)}</b>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {chosen && chosen.days > ETA_DAYS && (
            <p className="warn small">{L('Tiba setelah kapal berangkat. Barang harus dikirim ke pelabuhan berikutnya.', 'Arrives after the vessel leaves. Parts would have to go to the next port.')}</p>
          )}
          <div className="row between">
            <span className="muted small">
              {chosen && (total > threshold
                ? L(`Di atas ${rp(threshold)} → perlu Dir. Armada + Dir. Keuangan`, `Above ${rp(threshold)} → needs Fleet + Finance Directors`)
                : L(`Sampai ${rp(threshold)} → cukup Dir. Armada`, `Up to ${rp(threshold)} → Fleet Director only`))}
            </span>
            <button
              className="btn primary"
              disabled={!chosen}
              onClick={() => advance('hq', 'Dewi (Pengadaan)', L(`Memilih ${chosen?.name}, ${rp(total)}; diajukan untuk persetujuan`, `Chose ${chosen?.name}, ${rp(total)}; sent for approval`), 1)}
            >
              {L('Ajukan persetujuan', 'Request approval')}
            </button>
          </div>
        </Device>
      )
      break
    case 4:
      screen = (
        <div className="row gap wrap center">
          {approvers.map((a) => (
            <Device key={a.key} kind="phone">
              <div className="wa-head">Telegram · {a.name}</div>
              <div className="wa-msg in">
                <b>{L('Persetujuan PO', 'PO approval')}</b>
                <div>
                  TB BSM 03 · {s.qty}× {L(item.id, item.en)}
                </div>
                <div>
                  {chosen?.name} · <b>{rp(total)}</b>
                </div>
                <div className="muted small">
                  {L('3 penawaran dibandingkan · foto kerusakan terlampir', 'Quotes compared · damage photo attached')}
                </div>
              </div>
              {s.approvals[a.key] ? (
                <div className="sync-badge ok">✓ {L('Disetujui', 'Approved')}</div>
              ) : (
                <div className="row gap">
                  <button className="btn ghost grow" onClick={() => log('director', a.name, L('Menolak PO (contoh)', 'Rejected PO (sample)'), 0.1)}>
                    {L('Tolak', 'Reject')}
                  </button>
                  <button
                    className="btn success grow"
                    onClick={() => log('director', `${a.name} (${a.role})`, L(`Menyetujui PO ${rp(total)} dari ponsel`, `Approved PO ${rp(total)} from phone`), 0.5, { approvals: { ...s.approvals, [a.key]: true } })}
                  >
                    {L('Setujui', 'Approve')}
                  </button>
                </div>
              )}
              <div className="muted small">{a.role}</div>
            </Device>
          ))}
          <div className="row end full">
            <button className="btn primary" disabled={!allApproved} onClick={() => advance('system', 'Ops Hub', L('Semua persetujuan lengkap', 'All approvals complete'), 0.1, { poNo: 'PO-2612-0' + (40 + s.item) })}>
              {L('Lanjut', 'Next')}
            </button>
          </div>
        </div>
      )
      break
    case 5:
      screen = (
        <Device kind="laptop">
          <div className="app-bar">{s.poNo}</div>
          <div className="doc">
            <div className="row between">
              <b>PURCHASE ORDER {s.poNo}</b>
              <span>PT BSML Tbk</span>
            </div>
            <div>Vendor: {chosen?.name}</div>
            <div>
              {s.qty}× {L(item.id, item.en)} @ {rp(chosen?.unit ?? 0)} + {L('ongkir', 'shipping')} {rp(chosen?.ship ?? 0)}
            </div>
            <div>
              <b>Total {rp(total)}</b>
            </div>
            <div>{L('Kirim ke', 'Deliver to')}: TB BSM 03 · {L('Pelabuhan Samarinda, agen PT Mahakam Agency', 'Samarinda port, agent PT Mahakam Agency')}</div>
          </div>
          <div className="row end">
            <button className="btn primary" onClick={() => advance('hq', 'Dewi (Pengadaan)', L(`${s.poNo} diterbitkan; vendor dan kapal diberi tahu`, `${s.poNo} issued; vendor and vessel notified`), 1)}>
              {L('Terbitkan & kirim PO', 'Issue & send PO')}
            </button>
          </div>
        </Device>
      )
      break
    case 6:
      screen = (
        <Device kind="phone">
          <div className="wa-head">{L('Tautan sekali pakai', 'Single-use link')} · PT Mahakam Agency</div>
          <p>
            {L('Unggah DO bertanda tangan untuk', 'Upload the signed DO for')} <b>{s.poNo}</b>
          </p>
          <button className={'btn block ' + (s.doUploaded ? 'success' : 'light')} onClick={() => set({ doUploaded: true })}>
            {s.doUploaded ? '✓ DO-MHK-7781.jpg' : '📷 ' + L('Foto DO', 'Photograph DO')}
          </button>
          {s.doUploaded && (
            <div className="extract">
              {L('Dibaca', 'Read')}: {s.qty}× {item.code} · {L('diterima di dermaga', 'delivered at jetty')}
            </div>
          )}
          <button className="btn primary block" disabled={!s.doUploaded} onClick={() => advance('vendor', 'PT Mahakam Agency', L('DO bertanda tangan diunggah lewat tautan', 'Signed DO uploaded via link'), ETA_DAYS * 24 - 30, { received: s.qty })}>
            {L('Kirim', 'Submit')}
          </button>
        </Device>
      )
      break
    case 7:
      screen = (
        <Device kind="tablet">
          <div className="app-bar">TB BSM 03 · {L('Terima barang', 'Receive goods')}</div>
          <div className="req-card">
            {s.poNo} · DO-MHK-7781 · {L('dipesan', 'ordered')} {s.qty}
          </div>
          <label className="field inline">
            <span>{L('Jumlah diterima', 'Qty received')}</span>
            <input type="number" min={0} value={s.received} onChange={(e) => set({ received: Number(e.target.value) })} />
          </label>
          {s.received !== s.qty && <p className="warn small">{L('Tidak sama dengan DO. Kantor pusat akan diberi tahu.', 'Does not match the DO. HQ will be notified.')}</p>}
          <div className="row end">
            <button className="btn primary" onClick={() => advance('crew', 'Rudi H. (KKM)', L(`Menerima ${s.received} dari ${s.qty}; stok kapal +${s.received}`, `Received ${s.received} of ${s.qty}; vessel stock +${s.received}`), 1)}>
              {L('Konfirmasi terima', 'Confirm receipt')}
            </button>
          </div>
        </Device>
      )
      break
    case 8: {
      const late = s.daysSince > proofDays
      const held = s.daysSince > holdDays
      screen = (
        <Device kind="tablet">
          <div className="app-bar">TB BSM 03 · {L('Bukti pemasangan', 'Proof of installation')}</div>
          <label className="field">
            <span>
              {L('Simulasi: hari sejak barang diterima', 'Simulate: days since receipt')} — <b>{s.daysSince}</b>
            </span>
            <input type="range" min={0} max={21} value={s.daysSince} onChange={(e) => set({ daysSince: Number(e.target.value) })} />
          </label>
          {held ? (
            <div className="alert orange">
              {L(`Lewat ${holdDays} hari: permintaan ${item.id} berikutnya dari kapal ini ditahan dan perlu persetujuan direktur.`, `Over ${holdDays} days: further requests for ${item.en} from this vessel are held for director approval.`)}
            </div>
          ) : late ? (
            <div className="alert amber">{L(`Lewat ${proofDays} hari: ditandai ke kantor pusat.`, `Over ${proofDays} days: flagged to HQ.`)}</div>
          ) : (
            <div className="muted small">{L(`Batas ${proofDays} hari.`, `Due within ${proofDays} days.`)}</div>
          )}
          {proofItems.map((p) => (
            <label key={p.k} className="check">
              <input type="checkbox" checked={!!s.proof[p.k]} onChange={(e) => set({ proof: { ...s.proof, [p.k]: e.target.checked } })} />
              {p.l}
            </label>
          ))}
          <div className="row end">
            <button className="btn primary" disabled={!proofDone} onClick={() => advance('crew', 'Rudi H. (KKM) · Capt. Anwar', L(`Bukti pemasangan lengkap (hari ke-${s.daysSince})`, `Proof of installation complete (day ${s.daysSince})`), s.daysSince * 24)}>
              {L('Kirim bukti', 'Submit proof')}
            </button>
          </div>
        </Device>
      )
      break
    }
    case 9:
      screen = (
        <Device kind="laptop">
          <div className="app-bar">{L('Pencocokan 3 dokumen', '3-way match')}</div>
          <label className="toggle">
            <input type="checkbox" checked={s.invoiceMismatch} onChange={(e) => set({ invoiceMismatch: e.target.checked })} />
            {L('Simulasikan faktur yang tidak cocok', 'Simulate a mismatched invoice')}
          </label>
          <table className="tbl">
            <thead>
              <tr>
                <th></th>
                <th>PO</th>
                <th>DO / {L('terima', 'receipt')}</th>
                <th>{L('Faktur', 'Invoice')}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{L('Jumlah', 'Qty')}</td>
                <td>{s.qty}</td>
                <td>{s.received}</td>
                <td className={invoiceQty !== s.received ? 'warn' : ''}>{invoiceQty}</td>
              </tr>
              <tr>
                <td>{L('Nilai', 'Amount')}</td>
                <td>{rp(total)}</td>
                <td>—</td>
                <td className={invoiceAmt !== total ? 'warn' : ''}>{rp(invoiceAmt)}</td>
              </tr>
              <tr>
                <td>{L('Bukti pasang', 'Install proof')}</td>
                <td colSpan={3}>✓</td>
              </tr>
            </tbody>
          </table>
          {matchOk ? (
            <div className="sync-badge ok">✓ {L('Cocok. Siap dibayar.', 'Matched. Ready to pay.')}</div>
          ) : (
            <div className="alert orange">{L('Tidak cocok. Faktur ditahan sampai dijelaskan vendor.', 'Mismatch. Invoice held until the vendor explains.')}</div>
          )}
          <div className="row end">
            <button className="btn primary" disabled={!matchOk} onClick={() => advance('system', 'Ops Hub · Document AI', L('Faktur cocok dengan PO, DO dan bukti pemasangan', 'Invoice matched to PO, DO and proof of install'), 26)}>
              {L('Setujui untuk dibayar', 'Approve for payment')}
            </button>
          </div>
        </Device>
      )
      break
    case 10:
      screen = (
        <Device kind="laptop">
          <div className="app-bar">{L('Ekspor ke HAF', 'Export to HAF')}</div>
          <pre className="code">
            {`po_no,vendor,item,qty,amount_idr,vessel,status
${s.poNo},${chosen?.name},${item.code},${s.qty},${total},TB BSM 03,APPROVED_FOR_PAYMENT`}
          </pre>
          {s.reached > 10 ? (
            <div className="sync-badge ok">✓ {L('Terkirim ke HAF. Alur selesai.', 'Sent to HAF. Flow complete.')}</div>
          ) : (
            <div className="row end">
              <button className="btn primary" onClick={() => log('system', 'Ops Hub → HAF', L('Transaksi disetujui dikirim ke HAF; vendor dijadwalkan dibayar', 'Approved transaction sent to HAF; vendor payment scheduled'), 2, { reached: 11 })}>
                {L('Kirim ke HAF', 'Send to HAF')}
              </button>
            </div>
          )}
        </Device>
      )
      break
  }

  return (
    <FlowShell steps={STEPS} current={s.cur} reached={s.reached} onPick={(i) => set({ cur: i })} audit={s.audit} onReset={() => setS(init())} side={side}>
      {screen}
    </FlowShell>
  )
}
