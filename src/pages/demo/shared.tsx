import { QA_ENABLED } from '../../features'
import type { ReactNode } from 'react'
import { useLang, type Bi } from '../../i18n'

export type Lane = 'crew' | 'hq' | 'director' | 'vendor' | 'system'

export const LANES: Record<Lane, { label: Bi; device: Bi }> = {
  crew: { label: { id: 'Kru kapal', en: 'Vessel crew' }, device: { id: 'Tablet kapal', en: 'Vessel tablet' } },
  hq: { label: { id: 'Kantor pusat', en: 'Head office' }, device: { id: 'Laptop', en: 'Laptop' } },
  director: { label: { id: 'Direksi', en: 'Directors' }, device: { id: 'Ponsel · WhatsApp', en: 'Phone · WhatsApp' } },
  vendor: { label: { id: 'Vendor / agen', en: 'Vendor / agent' }, device: { id: 'Tautan WhatsApp', en: 'WhatsApp link' } },
  system: { label: { id: 'Sistem', en: 'System' }, device: { id: 'Ops Hub · HAF', en: 'Ops Hub · HAF' } },
}

export interface StepDef {
  lane: Lane
  title: Bi
}

export interface AuditItem {
  at: Date
  lane: Lane
  who: string
  what: string
}

export const rp = (n: number) => 'Rp ' + Math.round(n).toLocaleString('id-ID')

export function fmtTime(d: Date, lang: string) {
  return d.toLocaleString(lang === 'id' ? 'id-ID' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function FlowShell({
  steps,
  current,
  reached,
  onPick,
  audit,
  onReset,
  side,
  children,
}: {
  steps: StepDef[]
  current: number
  reached: number
  onPick: (i: number) => void
  audit: AuditItem[]
  onReset: () => void
  side?: ReactNode
  children: ReactNode
}) {
  const { t, b, lang } = useLang()
  const step = steps[current]
  return (
    <div className="flow">
      <ol className="stepper">
        {steps.map((s, i) => (
          <li key={i} className={`lane-${s.lane} ${i === current ? 'cur' : ''} ${i < reached ? 'done' : ''}`}>
            <button disabled={i > reached} onClick={() => onPick(i)} title={b(LANES[s.lane].label)}>
              <span className="n">{i < reached && i !== current ? '✓' : i + 1}</span>
              <span className="l">{b(s.title)}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="flow-body">
        <div className="stage">
          <div className={`stage-head lane-${step.lane}`}>
            <span className="lane-pill">
              {t('actingAs')}: {b(LANES[step.lane].label)} · {b(LANES[step.lane].device)}
            </span>
            <span className="muted small">
              {t('step')} {current + 1}/{steps.length}
            </span>
          </div>
          <div className="stage-body">{children}</div>
        </div>

        <aside className="flow-side">
          {side}
          <div className="card audit">
            <div className="row between">
              <h4>{t('auditTrail')}</h4>
              <button className="btn ghost small" onClick={onReset}>
                ↺ {t('reset')}
              </button>
            </div>
            <ol>
              {[...audit].reverse().map((a, i) => (
                <li key={i}>
                  <span className={'lane-dot lane-' + a.lane} />
                  <div>
                    <div className="small muted">
                      {fmtTime(a.at, lang)} · {a.who}
                    </div>
                    <div>{a.what}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  )
}

export function Device({ kind, children }: { kind: 'tablet' | 'phone' | 'laptop'; children: ReactNode }) {
  return (
    <div className={'device ' + kind}>
      <div className="device-screen">{children}</div>
    </div>
  )
}

export function ParamTag({ label, value, source, qid }: { label: string; value: string; source: string; qid: string }) {
  const { t } = useLang()
  if (!QA_ENABLED)
    return (
      <span className="param-tag">
        <span>{label}</span>
        <b>{value}</b>
      </span>
    )
  return (
    <a className={'param-tag ' + source} href={'#/qa/' + qid} title={t('linkToQ')}>
      <span>{label}</span>
      <b>{value}</b>
    </a>
  )
}

/** Daily deviation from expected consumption (%), as bars around zero with the flag threshold. */
export function DailyChart({
  days,
  actual,
  expected,
  threshold,
  sensor,
}: {
  days: string[]
  actual: number[]
  expected: number[]
  threshold: number
  sensor?: number[]
}) {
  const W = 560
  const H = 230
  const P = { l: 40, r: 12, t: 14, b: 28 }
  const dev = actual.map((a, i) => ((a - expected[i]) / expected[i]) * 100)
  const sdev = sensor?.map((a, i) => ((a - expected[i]) / expected[i]) * 100)
  const top = Math.max(threshold * 1.6, ...dev, ...(sdev ?? [])) + 2
  const bottom = Math.min(-threshold, ...dev) - 2
  const y = (v: number) => P.t + ((top - v) / (top - bottom)) * (H - P.t - P.b)
  const slot = (W - P.l - P.r) / days.length
  const cx = (i: number) => P.l + slot * (i + 0.5)
  const bw = slot * 0.5
  const ticks = [bottom, 0, threshold, top].map((v) => Math.round(v))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Daily fuel deviation from expected">
      {ticks.map((v) => (
        <g key={v}>
          <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} className={v === 0 ? 'zero' : 'grid'} />
          <text x={P.l - 6} y={y(v) + 4} textAnchor="end" className="axis">
            {v > 0 ? '+' : ''}
            {v}%
          </text>
        </g>
      ))}
      <line x1={P.l} x2={W - P.r} y1={y(threshold)} y2={y(threshold)} className="thr" />
      {dev.map((d, i) => {
        const flag = d > threshold
        return (
          <g key={i}>
            <rect x={cx(i) - bw / 2} width={bw} y={Math.min(y(d), y(0))} height={Math.max(1, Math.abs(y(d) - y(0)))} className={flag ? 'bar flag' : 'bar'} rx={2} />
            <text x={cx(i)} y={d >= 0 ? y(d) - 5 : y(d) + 13} textAnchor="middle" className={flag ? 'val flag' : 'val'}>
              {d > 0 ? '+' : ''}
              {d.toFixed(1)}
            </text>
          </g>
        )
      })}
      {sdev?.map((d, i) => (
        <rect key={'s' + i} x={cx(i) - bw / 2 - 3} width={bw + 6} y={y(d) - 1.5} height={3} className="sensor-tick" />
      ))}
      {days.map((d, i) => (
        <text key={d} x={cx(i)} y={H - 8} textAnchor="middle" className="axis">
          {d}
        </text>
      ))}
    </svg>
  )
}
