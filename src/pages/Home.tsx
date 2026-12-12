import { useLang } from '../i18n'
import { MODULES } from '../data/questions'
import { useQA } from '../store/qa'
import { go } from '../App'

export default function Home() {
  const { t, b, lang } = useLang()
  const { questions, state, allEntries } = useQA()

  const states = questions.map((q) => ({ q, s: state(q.id) }))
  const total = states.length
  const agreed = states.filter((x) => x.s.status === 'agreed').length
  const discussing = states.filter((x) => x.s.status === 'discussing').length
  const open = total - agreed - discussing
  const waitClient = states.filter(
    (x) => x.s.status !== 'agreed' && x.q.answerBy !== 'provider' && !x.s.agreed.client,
  ).length
  const waitProvider = states.filter(
    (x) => x.s.status !== 'agreed' && x.q.answerBy !== 'client' && !x.s.agreed.provider,
  ).length

  const recent = [...allEntries].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 8)
  const qText = (id: string) => b(questions.find((q) => q.id === id)?.text)
  const kindLabel = { answer: t('answer'), comment: t('comment'), agree: t('agreedBy'), reopen: t('reopen') }

  return (
    <div className="page">
      <section className="hero">
        <div>
          <div className="kicker">{t('heroKicker')}</div>
          <h1>{t('heroTitle')}</h1>
          <p>{t('heroBody')}</p>
          <div className="row">
            <button className="btn primary" onClick={() => go('qa')}>
              {t('ctaQA')}
            </button>
            <button className="btn light" onClick={() => go('wireframes')}>
              {t('navWireframes')}
            </button>
            <button className="btn light" onClick={() => go('demo')}>
              {t('ctaDemo')}
            </button>
          </div>
        </div>
        <div className="hero-stat">
          <div className="big">
            {agreed}
            <small>/{total}</small>
          </div>
          <div>{t('stAgreed')}</div>
          <div className="bar">
            <span className="seg-agreed" style={{ width: `${(agreed / total) * 100}%` }} />
            <span className="seg-discussing" style={{ width: `${(discussing / total) * 100}%` }} />
          </div>
          <div className="legend">
            <span>
              <i className="dot agreed" /> {t('stAgreed')} {agreed}
            </span>
            <span>
              <i className="dot discussing" /> {t('stDiscussing')} {discussing}
            </span>
            <span>
              <i className="dot open" /> {t('stOpen')} {open}
            </span>
          </div>
        </div>
      </section>

      <section className="grid2">
        <div className="card">
          <h3>{t('byModule')}</h3>
          <ul className="modlist">
            {MODULES.map((m) => {
              const qs = states.filter((x) => x.q.module === m.id)
              const a = qs.filter((x) => x.s.status === 'agreed').length
              return (
                <li key={m.id}>
                  <a href={'#/qa/' + m.id}>{b(m.label)}</a>
                  <span className="mini-bar">
                    <span style={{ width: `${qs.length ? (a / qs.length) * 100 : 0}%` }} />
                  </span>
                  <span className="muted num">
                    {a}/{qs.length}
                  </span>
                </li>
              )
            })}
          </ul>
          <div className="row gap">
            <span className="chip client">
              {t('waitingClient')}: {waitClient}
            </span>
            <span className="chip provider">
              {t('waitingProvider')}: {waitProvider}
            </span>
          </div>
        </div>
        <div className="card">
          <h3>{t('recent')}</h3>
          {recent.length === 0 && <p className="muted">{t('noActivity')}</p>}
          <ul className="activity">
            {recent.map((e) => (
              <li key={e.id}>
                <span className={'role-dot ' + e.role} />
                <div>
                  <b>{e.author}</b> · {kindLabel[e.kind]} ·{' '}
                  <span className="muted">
                    {new Date(e.created_at).toLocaleString(lang === 'id' ? 'id-ID' : 'en-GB', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                  <div>
                    <a href={'#/qa/' + e.question_id}>{qText(e.question_id)}</a>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
