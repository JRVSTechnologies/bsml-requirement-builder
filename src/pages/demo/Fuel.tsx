import { QA_ENABLED } from '../../features'
import { useState } from 'react'
import { useLang } from '../../i18n'
import { useQA } from '../../store/qa'
import { DailyChart, Device, FlowShell, ParamTag, rp, type AuditItem, type Lane, type StepDef } from './shared'

const STEPS: StepDef[] = [
  { lane: 'hq', title: { id: 'Rencana bunker', en: 'Bunker plan' } },
  { lane: 'director', title: { id: 'Setujui pembelian', en: 'Approve purchase' } },
  { lane: 'vendor', title: { id: 'Kirim BBM + BDN', en: 'Deliver fuel + BDN' } },
  { lane: 'crew', title: { id: 'Sounding', en: 'Soundings' } },
  { lane: 'system', title: { id: 'Cek kurang terima', en: 'Short-receipt check' } },
  { lane: 'crew', title: { id: 'Laporan siang', en: 'Noon reports' } },
  { lane: 'system', title: { id: 'Sensor & perkiraan', en: 'Sensors vs expected' } },
  { lane: 'hq', title: { id: 'Selidiki selisih', en: 'Investigate' } },
  { lane: 'director', title: { id: 'Kokpit BBM', en: 'Fuel cockpit' } },
  { lane: 'system', title: { id: 'Rekonsiliasi HAF', en: 'HAF reconciliation' } },
]

const PRICE = 14_500 // Rp per litre, sample figure
const ROB0 = 58 // KL on board before bunkering
const START = new Date('2026-12-14T06:00:00+08:00')

// Expected KL/day per activity (sample baselines; real ones come from the Q&A)
const RATE = { port: 0.8, tow: 9.6, standby: 2.4 }
const DAYS: { act: keyof typeof RATE; factor: number; sensor: number }[] = [
  { act: 'port', factor: 1.02, sensor: 1.01 },
  { act: 'tow', factor: 0.98, sensor: 0.98 },
  { act: 'tow', factor: 1.03, sensor: 1.02 },
  { act: 'tow', factor: 1.02, sensor: 1.02 },
  { act: 'tow', factor: 1.12, sensor: 1.01 }, // planted: fuel left the tank but not through the engine
  { act: 'tow', factor: 0.99, sensor: 0.99 },
  { act: 'standby', factor: 1.04, sensor: 1.03 },
]

interface S {
  cur: number
  reached: number
  clock: Date
  audit: AuditItem[]
  order: number
  approved: boolean
  bdnRead: boolean
  after: number
  plant: boolean
  noonSent: number
  reasons: Record<number, string>
}

const init = (): S => ({
  cur: 0,
  reached: 0,
  clock: START,
  audit: [],
  order: 100,
  approved: false,
  bdnRead: false,
  after: ROB0 + 100 * 0.985,
  plant: true,
  noonSent: 0,
  reasons: {},
})

export default function Fuel() {
  const { lang } = useLang()
  const { params } = useQA()
  const L = (id: string, en: string) => (lang === 'id' ? id : en)
  const [s, setS] = useState<S>(init)

  const shortPct = params.bunkerShortPct.value
  const dailyPct = params.dailyVariancePct.value
  const threshold = params.approvalThreshold.value * 1_000_000

  const received = +(s.after - ROB0).toFixed(1)
  const shortKL = +(s.order - received).toFixed(1)
  const shortRate = (shortKL / s.order) * 100
  const shortFlag = shortRate > shortPct

  const days = DAYS.map((d, i) => {
    const expected = RATE[d.act]
    const factor = i === 4 && !s.plant ? 1.0 : d.factor
    return {
      label: L('H', 'D') + (i + 1),
      act: d.act,
      expected,
      actual: +(expected * factor).toFixed(2),
      sensor: +(expected * d.sensor).toFixed(2),
    }
  })
  const flags = days.map((d, i) => ({ i, ...d })).filter((d) => d.actual > d.expected * (1 + dailyPct / 100))
  const totalExp = days.reduce((a, d) => a + d.expected, 0)
  const totalAct = days.reduce((a, d) => a + d.actual, 0)
  const varianceKL = totalAct - totalExp
  const purchase = s.order * 1000 * PRICE
  const actLabel = { port: L('Di pelabuhan', 'In port'), tow: L('Tunda bermuatan', 'Towing laden'), standby: 'Standby' }

  const log = (lane: Lane, who: string, what: string, hours = 1, patch: Partial<S> = {}) =>
    setS((p) => {
      const at = new Date(p.clock.getTime() + hours * 3600_000)
      return { ...p, ...patch, clock: at, audit: [...p.audit, { at, lane, who, what }] }
    })
  const advance = (lane: Lane, who: string, what: string, hours = 1, patch: Partial<S> = {}) =>
    log(lane, who, what, hours, { ...patch, cur: s.cur + 1, reached: Math.max(s.reached, s.cur + 1) })
  const set = (patch: Partial<S>) => setS((p) => ({ ...p, ...patch }))

  const side = (
    <div className="card">
      <h4>{QA_ENABLED ? L('Parameter dari Tanya jawab', 'Parameters from Q&A') : L('Asumsi untuk didiskusikan', 'Assumptions to discuss')}</h4>
      <div className="param-tags">
        <ParamTag label={L('Kurang terima', 'Short receipt')} value={`> ${shortPct}%`} source={params.bunkerShortPct.source} qid={params.bunkerShortPct.questionId} />
        <ParamTag label={L('Selisih harian', 'Daily variance')} value={`> ${dailyPct}%`} source={params.dailyVariancePct.source} qid={params.dailyVariancePct.questionId} />
        <ParamTag label={L('Batas Dir. Armada', 'Fleet Dir. limit')} value={rp(threshold)} source={params.approvalThreshold.source} qid={params.approvalThreshold.questionId} />
      </div>
      <p className="muted small">{L('Harga BBM dan konsumsi per aktivitas adalah angka contoh.', 'Fuel price and per-activity consumption are sample figures.')}</p>
    </div>
  )

  let screen: React.ReactNode = null
  switch (s.cur) {
    case 0: {
      const plannedUse = days.reduce((a, d) => a + d.expected, 0)
      screen = (
        <Device kind="laptop">
          <div className="app-bar">{L('Rencana bunker', 'Bunker plan')} · TB BSM 05 + BG BSM 312 · Samarinda → Kendari</div>
          <table className="tbl">
            <tbody>
              <tr>
                <td>ROB {L('saat ini', 'now')}</td>
                <td>{ROB0} KL</td>
              </tr>
              <tr>
                <td>{L('Perkiraan pemakaian 7 hari', 'Expected use, 7 days')}</td>
                <td>
                  {plannedUse.toFixed(1)} KL <span className="muted small">(1 {L('hari pelabuhan', 'port day')}, 5 {L('hari tunda', 'towing days')}, 1 standby)</span>
                </td>
              </tr>
              <tr>
                <td>{L('Kapasitas tangki', 'Tank capacity')}</td>
                <td>180 KL</td>
              </tr>
            </tbody>
          </table>
          <label className="field inline">
            <span>{L('Jumlah dipesan (KL)', 'Order quantity (KL)')}</span>
            <input type="number" min={10} max={120} value={s.order} onChange={(e) => {
              const order = Math.min(120, Math.max(10, Number(e.target.value)))
              set({ order, after: +(ROB0 + order * 0.985).toFixed(1) })
            }} />
          </label>
          <div className="muted small">
            ROB {L('setelah bunker', 'after bunkering')}: {ROB0 + s.order} KL · {L('sisa setelah pelayaran', 'left after voyage')}: {(ROB0 + s.order - plannedUse).toFixed(1)} KL
          </div>
          <div className="row end">
            <button className="btn primary" onClick={() => advance('hq', 'Andi (Operasional)', L(`Rencana bunker ${s.order} KL diajukan`, `Bunker plan ${s.order} KL submitted`), 1)}>
              {L('Ajukan', 'Submit')}
            </button>
          </div>
        </Device>
      )
      break
    }
    case 1:
      screen = (
        <Device kind="phone">
          <div className="wa-head">WhatsApp · Muhammad Iqbal</div>
          <div className="wa-msg in">
            <b>{L('Persetujuan pembelian BBM', 'Fuel purchase approval')}</b>
            <div>TB BSM 05 · {s.order} KL · PT Pertamina Patra Niaga</div>
            <div>
              {rp(PRICE)}/L · <b>{rp(purchase)}</b>
            </div>
            {purchase > threshold && <div className="muted small">{L('Di atas batas: Dir. Keuangan ikut menyetujui', 'Above limit: Finance Director co-approves')}</div>}
          </div>
          {s.approved ? (
            <div className="sync-badge ok">✓ {L('Disetujui', 'Approved')}</div>
          ) : (
            <button className="btn success block" onClick={() => log('director', 'Muhammad Iqbal' + (purchase > threshold ? ' + Pramayari H.D.' : ''), L(`Menyetujui pembelian BBM ${rp(purchase)}`, `Approved fuel purchase ${rp(purchase)}`), 0.5, { approved: true })}>
              {L('Setujui', 'Approve')}
            </button>
          )}
          <button className="btn primary block" disabled={!s.approved} onClick={() => advance('system', 'Ops Hub', L('Pesanan BBM dikirim ke pemasok', 'Fuel order sent to supplier'), 18)}>
            {L('Lanjut', 'Next')}
          </button>
        </Device>
      )
      break
    case 2:
      screen = (
        <Device kind="phone">
          <div className="wa-head">{L('Tautan sekali pakai', 'Single-use link')} · {L('Pemasok BBM', 'Fuel supplier')}</div>
          <button className={'btn block ' + (s.bdnRead ? 'success' : 'light')} onClick={() => set({ bdnRead: true })}>
            {s.bdnRead ? '✓ BDN-PPN-55102.jpg' : '📷 ' + L('Foto BDN', 'Photograph BDN')}
          </button>
          {s.bdnRead && (
            <div className="extract">
              {L('Dibaca otomatis', 'Read automatically')}: <b>{s.order.toFixed(1)} KL</b> · {L('densitas', 'density')} 0,845 · 31 °C · B40
            </div>
          )}
          <button className="btn primary block" disabled={!s.bdnRead} onClick={() => advance('vendor', 'PT Pertamina Patra Niaga', L(`BDN ${s.order} KL diunggah`, `BDN ${s.order} KL uploaded`), 2)}>
            {L('Kirim', 'Submit')}
          </button>
        </Device>
      )
      break
    case 3:
      screen = (
        <Device kind="tablet">
          <div className="app-bar">TB BSM 05 · {L('Sounding tangki', 'Tank soundings')}</div>
          <div className="row gap wrap">
            <div className="stat">
              <span className="muted small">{L('Sebelum', 'Before')}</span>
              <b>{ROB0.toFixed(1)} KL</b>
            </div>
            <div className="stat">
              <span className="muted small">{L('Sesudah', 'After')}</span>
              <b>{s.after.toFixed(1)} KL</b>
            </div>
            <div className="stat">
              <span className="muted small">{L('Diterima', 'Received')}</span>
              <b>{received.toFixed(1)} KL</b>
            </div>
          </div>
          <label className="field">
            <span>{L('Simulasi: sounding sesudah bunker (foto meter dibaca otomatis)', 'Simulate: sounding after bunkering (gauge photo read automatically)')}</span>
            <input type="range" min={ROB0 + s.order * 0.95} max={ROB0 + s.order} step={0.1} value={s.after} onChange={(e) => set({ after: Number(e.target.value) })} />
          </label>
          <div className="row end">
            <button className="btn primary" onClick={() => advance('crew', 'Hendra (KKM)', L(`Sounding: diterima ${received} KL`, `Soundings: received ${received} KL`), 1)}>
              {L('Kirim sounding', 'Submit soundings')}
            </button>
          </div>
        </Device>
      )
      break
    case 4:
      screen = (
        <Device kind="laptop">
          <div className="app-bar">{L('Cek kurang terima', 'Short-receipt check')}</div>
          <table className="tbl">
            <tbody>
              <tr>
                <td>BDN</td>
                <td>{s.order.toFixed(1)} KL</td>
              </tr>
              <tr>
                <td>Sounding</td>
                <td>{received.toFixed(1)} KL</td>
              </tr>
              <tr>
                <td>{L('Selisih', 'Difference')}</td>
                <td className={shortFlag ? 'warn' : ''}>
                  {shortKL.toFixed(1)} KL ({shortRate.toFixed(2)}%) · {rp(shortKL * 1000 * PRICE)}
                </td>
              </tr>
            </tbody>
          </table>
          {shortFlag ? (
            <div className="alert orange">
              {L(`Di atas ${shortPct}%: ditandai. Klaim ke pemasok disiapkan dengan foto BDN dan sounding asli.`, `Above ${shortPct}%: flagged. A supplier claim is prepared with the original BDN and sounding photos.`)}
            </div>
          ) : (
            <div className="sync-badge ok">✓ {L(`Dalam batas ${shortPct}%.`, `Within ${shortPct}%.`)}</div>
          )}
          <div className="row end">
            <button className="btn primary" onClick={() => advance('system', 'Ops Hub', shortFlag ? L(`Kurang terima ${shortRate.toFixed(2)}% ditandai`, `Short receipt ${shortRate.toFixed(2)}% flagged`) : L('Penerimaan BBM dalam batas', 'Fuel receipt within tolerance'), 1)}>
              {L('Lanjut', 'Next')}
            </button>
          </div>
        </Device>
      )
      break
    case 5:
      screen = (
        <Device kind="tablet">
          <div className="app-bar">TB BSM 05 · {L('Laporan siang', 'Noon report')}</div>
          <label className="toggle">
            <input type="checkbox" checked={s.plant} onChange={(e) => set({ plant: e.target.checked })} />
            {L('Tanam selisih di hari ke-5 (untuk demo)', 'Plant a variance on day 5 (demo)')}
          </label>
          <table className="tbl">
            <thead>
              <tr>
                <th>{L('Hari', 'Day')}</th>
                <th>{L('Aktivitas', 'Activity')}</th>
                <th>{L('BBM terpakai', 'Fuel used')}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {days.map((d, i) => (
                <tr key={i} className={i < s.noonSent ? '' : 'dim'}>
                  <td>{d.label}</td>
                  <td>{actLabel[d.act]}</td>
                  <td>{i < s.noonSent ? `${d.actual.toFixed(2)} KL` : '—'}</td>
                  <td>{i < s.noonSent && <span className="sync-badge ok tiny">{L('Terkirim', 'Sent')}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="row end gap">
            {s.noonSent < days.length ? (
              <button className="btn primary" onClick={() => log('crew', 'Capt. Yusuf', L(`Laporan siang ${days[s.noonSent].label}: ${days[s.noonSent].actual} KL`, `Noon report ${days[s.noonSent].label}: ${days[s.noonSent].actual} KL`), 24, { noonSent: s.noonSent + 1 })}>
                {L('Kirim laporan', 'Send report')} {days[s.noonSent].label}
              </button>
            ) : (
              <button className="btn primary" onClick={() => advance('system', 'Ops Hub', L('7 laporan siang diterima', '7 noon reports received'), 0.1)}>
                {L('Lanjut', 'Next')}
              </button>
            )}
            {s.noonSent < days.length && (
              <button className="btn ghost" onClick={() => log('crew', 'Capt. Yusuf', L('7 laporan siang terkirim', '7 noon reports sent'), 24 * (days.length - s.noonSent), { noonSent: days.length })}>
                {L('Kirim semua', 'Send all')}
              </button>
            )}
          </div>
        </Device>
      )
      break
    case 6:
      screen = (
        <Device kind="laptop">
          <div className="app-bar">{L('Selisih konsumsi harian vs perkiraan (%)', 'Daily consumption vs expected (% deviation)')}</div>
          <DailyChart days={days.map((d) => d.label)} actual={days.map((d) => d.actual)} expected={days.map((d) => d.expected)} sensor={days.map((d) => d.sensor)} threshold={dailyPct} />
          <div className="legend">
            <span><i className="ln act" /> {L('Laporan siang / ROB', 'Noon report / ROB')}</span>
            <span><i className="ln sensor" /> {L('Sensor flow mesin', 'Engine flow sensor')}</span>
            <span><i className="ln exp" /> {L(`Batas tanda +${dailyPct}%`, `Flag threshold +${dailyPct}%`)}</span>
          </div>
          {flags.length > 0 ? (
            <div className="alert orange">
              {flags.map((f) => L(`${f.label}: ${f.actual} KL vs ${f.expected} KL (+${(((f.actual - f.expected) / f.expected) * 100).toFixed(1)}%), sensor mesin hanya ${f.sensor} KL`, `${f.label}: ${f.actual} KL vs ${f.expected} KL (+${(((f.actual - f.expected) / f.expected) * 100).toFixed(1)}%), engine sensor only ${f.sensor} KL`)).join(' · ')}
            </div>
          ) : (
            <div className="sync-badge ok">✓ {L('Semua hari dalam batas.', 'All days within tolerance.')}</div>
          )}
          <div className="row end">
            <button className="btn primary" onClick={() => advance('system', 'Ops Hub', flags.length ? L(`${flags.length} hari melewati +${dailyPct}%; ditandai ke kantor pusat`, `${flags.length} day(s) over +${dailyPct}%; flagged to HQ`) : L('Konsumsi sesuai perkiraan', 'Consumption as expected'), 0.5)}>
              {L('Lanjut', 'Next')}
            </button>
          </div>
        </Device>
      )
      break
    case 7: {
      const items = [
        ...(shortFlag ? [{ key: -1, text: L(`Kurang terima bunker ${shortRate.toFixed(2)}%`, `Bunker short receipt ${shortRate.toFixed(2)}%`) }] : []),
        ...flags.map((f) => ({ key: f.i, text: L(`${f.label}: konsumsi +${(((f.actual - f.expected) / f.expected) * 100).toFixed(1)}%`, `${f.label}: consumption +${(((f.actual - f.expected) / f.expected) * 100).toFixed(1)}%`) })),
      ]
      const opts = [
        L('Cuaca buruk / arus kuat', 'Bad weather / strong current'),
        L('Kesalahan sounding, dikoreksi', 'Sounding error, corrected'),
        L('Klaim ke pemasok', 'Claim against supplier'),
        L('Dugaan BBM keluar tanpa melalui mesin: investigasi', 'Suspected fuel loss not through engine: investigate'),
      ]
      const allClosed = items.every((it) => s.reasons[it.key])
      screen = (
        <Device kind="laptop">
          <div className="app-bar">{L('Daftar masalah BBM', 'Fuel exceptions')}</div>
          {items.length === 0 && <p className="muted">{L('Tidak ada tanda.', 'No flags.')}</p>}
          {items.map((it) => (
            <div key={it.key} className="exception">
              <div>
                <b>TB BSM 05</b> · {it.text}
              </div>
              <select value={s.reasons[it.key] ?? ''} onChange={(e) => set({ reasons: { ...s.reasons, [it.key]: e.target.value } })}>
                <option value="">{L('Pilih penjelasan…', 'Choose explanation…')}</option>
                {opts.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
          ))}
          <div className="row end">
            <button className="btn primary" disabled={!allClosed} onClick={() => advance('hq', 'Andi (Operasional)', items.length ? L(`${items.length} tanda ditutup dengan penjelasan`, `${items.length} flag(s) closed with explanation`) : L('Tidak ada tanda', 'No flags'), 3)}>
              {L('Tutup tanda', 'Close flags')}
            </button>
          </div>
        </Device>
      )
      break
    }
    case 8:
      screen = (
        <Device kind="phone">
          <div className="wa-head">{L('Kokpit direksi', 'Director cockpit')} · BBM</div>
          <div className="tiles">
            <div className="tile">
              <span>{L('Biaya BBM pelayaran', 'Voyage fuel cost')}</span>
              <b>{rp(totalAct * 1000 * PRICE)}</b>
            </div>
            <div className={'tile ' + (varianceKL > 0.5 ? 'bad' : '')}>
              <span>{L('Selisih vs perkiraan', 'Variance vs expected')}</span>
              <b>
                {varianceKL >= 0 ? '+' : ''}
                {varianceKL.toFixed(1)} KL
              </b>
              <small>{rp(varianceKL * 1000 * PRICE)}</small>
            </div>
            <div className={'tile ' + (shortFlag ? 'bad' : '')}>
              <span>{L('Klaim ke pemasok', 'Supplier claim')}</span>
              <b>{shortFlag ? rp(shortKL * 1000 * PRICE) : '—'}</b>
            </div>
            <div className="tile">
              <span>{L('Tanda terbuka', 'Open flags')}</span>
              <b>0</b>
            </div>
          </div>
          <button className="btn primary block" onClick={() => advance('director', 'David W. (CEO)', L('Melihat kokpit BBM pelayaran', 'Viewed voyage fuel cockpit'), 1)}>
            {L('Lanjut', 'Next')}
          </button>
        </Device>
      )
      break
    case 9:
      screen = (
        <Device kind="laptop">
          <div className="app-bar">{L('Rekonsiliasi ke HAF', 'Reconciliation to HAF')}</div>
          <pre className="code">
            {`voyage,vessel,bdn_kl,received_kl,consumed_kl,expected_kl,cost_idr,claim_idr
V-2612-05,TB BSM 05,${s.order},${received},${totalAct.toFixed(2)},${totalExp.toFixed(2)},${Math.round(totalAct * 1000 * PRICE)},${shortFlag ? Math.round(shortKL * 1000 * PRICE) : 0}`}
          </pre>
          {s.reached > 9 ? (
            <div className="sync-badge ok">✓ {L('Terkirim ke HAF. Alur selesai.', 'Sent to HAF. Flow complete.')}</div>
          ) : (
            <div className="row end">
              <button className="btn primary" onClick={() => log('system', 'Ops Hub → HAF', L('Biaya BBM per pelayaran dikirim ke HAF', 'Voyage fuel cost sent to HAF'), 2, { reached: 10 })}>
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
