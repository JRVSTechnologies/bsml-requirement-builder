import { useEffect, useState } from 'react'
import { useLang } from '../i18n'
import { SCREENS, SCREEN_GROUPS } from '../data/wireframes'
import { useQA } from '../store/qa'
import { AddQuestion, QuestionCard } from './QA'
import { QA_ENABLED } from '../features'

const img = (id: string) => `./wireframes/${id}.webp`

export default function Wireframes({ focus }: { focus?: string }) {
  const { t, b } = useLang()
  const { questions, state, addQuestion, user } = useQA()
  const screen = SCREENS.find((s) => s.id === focus) ?? SCREENS[0]
  const [open, setOpen] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [zoom, setZoom] = useState(false)

  useEffect(() => {
    setOpen(`screen-${screen.id}-missing`)
    setAdding(false)
    setZoom(false)
  }, [screen.id])

  const qs = questions.filter((q) => q.screen === screen.id)
  const openCount = (id: string) =>
    questions.filter((q) => q.screen === id && state(q.id).status !== 'agreed').length
  const idx = SCREENS.indexOf(screen)
  const prev = SCREENS[idx - 1]
  const next = SCREENS[idx + 1]

  return (
    <div className="page wf">
      <aside className="side wf-side">
        {SCREEN_GROUPS.map((g) => (
          <div key={g.id} className="wf-group">
            <div className="wf-group-label">{b(g.label)}</div>
            {SCREENS.filter((s) => s.group === g.id).map((s) => (
              <a key={s.id} href={'#/wireframes/' + s.id} className={'side-item ' + (s.id === screen.id ? 'on' : '')}>
                <span>{b(s.title)}</span>
                {QA_ENABLED && <span className="num">{openCount(s.id) || '✓'}</span>}
              </a>
            ))}
          </div>
        ))}
      </aside>

      <section className="wf-main">
        <div className="page-head">
          <div>
            <div className="kicker">{t('wfTitle').toUpperCase()}</div>
            <h1>{b(screen.title)}</h1>
            <p className="muted">{b(screen.summary)}</p>
          </div>
          <div className="row gap">
            {prev && (
              <a className="btn ghost" href={'#/wireframes/' + prev.id} aria-label="Previous">
                ←
              </a>
            )}
            {next && (
              <a className="btn ghost" href={'#/wireframes/' + next.id} aria-label="Next">
                →
              </a>
            )}
          </div>
        </div>

        <figure className={'wf-figure ' + screen.device + (zoom ? ' zoom' : '')}>
          <button className="wf-img-btn" onClick={() => setZoom(!zoom)} title={t('wfOpen')}>
            <img src={img(screen.id)} alt={b(screen.title)} loading="lazy" />
          </button>
          <figcaption className="row between">
            <span className="muted small">{t('wfDraft')}</span>
            <span className="row gap">
              <button className="btn ghost small" onClick={() => setZoom(!zoom)}>
                {zoom ? '−' : '+'} {t('wfOpen')}
              </button>
              {screen.demo && (
                <a className="btn light small" href={'#/demo/' + screen.demo}>
                  ▶ {t('wfTryDemo')}
                </a>
              )}
            </span>
          </figcaption>
        </figure>

        {!QA_ENABLED && screen.questions.length > 0 && (
          <div className="card wf-points">
            <h3>{t('wfPoints')}</h3>
            <ul>
              {screen.questions.map((q) => (
                <li key={q.id}>{b(q.text)}</li>
              ))}
            </ul>
          </div>
        )}
        {QA_ENABLED && (
          <>
        <div className="row between wf-qhead">
          <h3>{t('wfQuestions')}</h3>
          {user && (
            <button className="btn primary small" onClick={() => setAdding(true)}>
              + {t('wfAddQ')}
            </button>
          )}
        </div>
        {adding && (
          <AddQuestion
            defaultModule="screens"
            lockModule
            onCancel={() => setAdding(false)}
            onSave={async (m, text, by) => {
              await addQuestion(m, text, by, screen.id)
              setAdding(false)
            }}
          />
        )}
        {qs.map((q) => (
          <QuestionCard key={q.id} q={q} open={open === q.id} onToggle={() => setOpen(open === q.id ? null : q.id)} showScreen={false} />
        ))}
          </>
        )}
      </section>
    </div>
  )
}
