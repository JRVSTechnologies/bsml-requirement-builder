import { useEffect, useMemo, useState } from 'react'
import { useLang } from '../i18n'
import { MODULES, type Answerer, type ModuleId, type Question } from '../data/questions'
import { useQA, type Status } from '../store/qa'
import type { EntryKind } from '../store/types'
import { screenTitle } from '../data/wireframes'

export default function QA({ focus }: { focus?: string }) {
  const { t, b } = useLang()
  const { questions, state, addQuestion, params } = useQA()
  const isModule = MODULES.some((m) => m.id === focus)
  const [mod, setMod] = useState<ModuleId | 'all'>(isModule ? (focus as ModuleId) : 'all')
  const [status, setStatus] = useState<Status | 'all'>('all')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string | null>(!isModule && focus ? focus : null)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    if (isModule) setMod(focus as ModuleId)
    else if (focus) {
      setOpen(focus)
      setTimeout(() => document.getElementById('q-' + focus)?.scrollIntoView({ block: 'start' }), 50)
    }
  }, [focus, isModule])

  const list = useMemo(
    () =>
      questions.filter((q) => {
        if (mod !== 'all' && q.module !== mod) return false
        if (status !== 'all' && state(q.id).status !== status) return false
        if (query && !(b(q.text) + ' ' + b(q.screen ? screenTitle(q.screen) : undefined)).toLowerCase().includes(query.toLowerCase())) return false
        return true
      }),
    [questions, mod, status, query, state, b],
  )

  const exportMd = () => {
    const lines: string[] = ['# BSML Ops Hub · Q&A export', '', new Date().toISOString(), '']
    for (const m of MODULES) {
      lines.push(`## ${b(m.label)}`, '')
      for (const q of questions.filter((x) => x.module === m.id)) {
        const s = state(q.id)
        lines.push(`### ${b(q.text)}`, '', `- Status: ${s.status}`)
        if (q.assumption) lines.push(`- ${t('assumption')}: ${b(q.assumption)}`)
        if (q.param) lines.push(`- ${t('currentValue')}: ${params[q.param.key].value} ${b(q.param.unit)}`)
        for (const e of s.entries)
          lines.push(
            `- ${e.created_at.slice(0, 16).replace('T', ' ')} · ${e.author} (${e.role}) · ${e.kind}${
              e.value != null ? ` [${e.value}]` : ''
            }${e.body ? ': ' + e.body : ''}`,
          )
        lines.push('')
      }
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `bsml-qa-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
  }

  const counts = (m: ModuleId | 'all') => {
    const qs = questions.filter((q) => m === 'all' || q.module === m)
    return `${qs.filter((q) => state(q.id).status === 'agreed').length}/${qs.length}`
  }

  return (
    <div className="page qa">
      <aside className="side">
        <button className={'side-item ' + (mod === 'all' ? 'on' : '')} onClick={() => setMod('all')}>
          <span>{t('all')}</span>
          <span className="num">{counts('all')}</span>
        </button>
        {MODULES.map((m) => (
          <button key={m.id} className={'side-item ' + (mod === m.id ? 'on' : '')} onClick={() => setMod(m.id)}>
            <span>{b(m.label)}</span>
            <span className="num">{counts(m.id)}</span>
          </button>
        ))}
      </aside>

      <section className="qa-main">
        <div className="toolbar">
          <input
            className="search"
            placeholder={t('search')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="seg small">
            {(['all', 'open', 'discussing', 'agreed'] as const).map((s) => (
              <label key={s} className={status === s ? 'on' : ''}>
                <input type="radio" checked={status === s} onChange={() => setStatus(s)} />
                {s === 'all' ? t('all') : t(s === 'open' ? 'stOpen' : s === 'discussing' ? 'stDiscussing' : 'stAgreed')}
              </label>
            ))}
          </div>
          <span className="spacer" />
          <button className="btn ghost" onClick={exportMd}>
            {t('export')}
          </button>
          <button className="btn primary" onClick={() => setAdding(true)}>
            + {t('addQuestion')}
          </button>
        </div>

        {adding && (
          <AddQuestion
            defaultModule={mod === 'all' ? 'scope' : mod}
            onCancel={() => setAdding(false)}
            onSave={async (m, text, by) => {
              await addQuestion(m, text, by)
              setAdding(false)
            }}
          />
        )}

        <p className="muted small">
          {list.length} {t('questions')} · {t('agreeHint')}
        </p>

        {list.map((q) => (
          <QuestionCard key={q.id} q={q} open={open === q.id} onToggle={() => setOpen(open === q.id ? null : q.id)} />
        ))}
      </section>
    </div>
  )
}

function StatusBadge({ s }: { s: Status }) {
  const { t } = useLang()
  return (
    <span className={'badge ' + s}>
      {t(s === 'open' ? 'stOpen' : s === 'discussing' ? 'stDiscussing' : 'stAgreed')}
    </span>
  )
}

export function QuestionCard({
  q,
  open,
  onToggle,
  showScreen = true,
}: {
  q: Question
  open: boolean
  onToggle: () => void
  showScreen?: boolean
}) {
  const { t, b, lang } = useLang()
  const { state, add, user, params } = useQA()
  const s = state(q.id)
  const [kind, setKind] = useState<'answer' | 'comment'>('answer')
  const [body, setBody] = useState('')
  const [value, setValue] = useState('')

  const answerByLabel = q.answerBy === 'client' ? t('answerByClient') : q.answerBy === 'provider' ? t('answerByProvider') : t('answerByBoth')
  const kindLabel: Record<EntryKind, string> = {
    answer: t('answer'),
    comment: t('comment'),
    agree: t('agreedBy'),
    reopen: t('reopen'),
  }
  const p = q.param ? params[q.param.key] : null
  const hasAnswer = s.entries.some((e) => e.kind === 'answer')
  const myAgreed = user ? s.agreed[user.role] : false

  const submit = async () => {
    const v = kind === 'answer' && q.param && value !== '' ? Number(value) : null
    if (!body.trim() && v == null) return
    await add(q.id, kind, body.trim(), v)
    setBody('')
    setValue('')
  }

  return (
    <article id={'q-' + q.id} className={'qcard ' + (open ? 'open' : '')}>
      <button className="qhead" onClick={onToggle} aria-expanded={open}>
        <StatusBadge s={s.status} />
        <span className="qtext">
          {q.screen && showScreen && <span className="screen-tag">{b(screenTitle(q.screen))}</span>}
          {b(q.text)}
        </span>
        <span className="qmeta">
          {q.priority === 'high' && <span className="tag gold">{t('priorityHigh')}</span>}
          {q.param && <span className="tag blue">{t('drivesDemo')}</span>}
          {q.custom && <span className="tag">{t('customTag')}</span>}
          <span className="agree-dots" title={`${t('roleClient')} / ${t('roleProvider')}`}>
            <i className={'role-dot client ' + (s.agreed.client ? '' : 'off')} />
            <i className={'role-dot provider ' + (s.agreed.provider ? '' : 'off')} />
          </span>
          {s.entries.filter((e) => e.kind === 'answer' || e.kind === 'comment').length > 0 && (
            <span className="count">{s.entries.filter((e) => e.kind === 'answer' || e.kind === 'comment').length}</span>
          )}
        </span>
      </button>

      {open && (
        <div className="qbody">
          <div className="row gap wrap small muted">
            <span>{answerByLabel}</span>
            {q.screen && showScreen && <a href={'#/wireframes/' + q.screen}>{t('seeWireframe')} →</a>}
          </div>
          {q.assumption && (
            <div className="assumption">
              <div className="label">{t('assumption')}</div>
              {b(q.assumption)}
            </div>
          )}
          {q.param && p && (
            <div className="param-line">
              {t('currentValue')}: <b>{p.value} {b(q.param.unit)}</b>{' '}
              <span className="muted">
                ({p.source === 'default' ? t('defaultValue') : p.source === 'agreed' ? t('stAgreed') : t('answer')}) ·{' '}
                <a href="#/demo">{t('navDemo')} →</a>
              </span>
            </div>
          )}

          <ol className="thread">
            {s.entries.length === 0 && <li className="muted">{t('noEntries')}</li>}
            {s.entries.map((e) => (
              <li key={e.id} className={'entry ' + e.kind + ' ' + e.role}>
                <div className="entry-head">
                  <span className={'role-dot ' + e.role} />
                  <b>{e.author}</b>
                  <span className="muted">· {e.role === 'client' ? t('roleClient') : t('roleProvider')}</span>
                  <span className={'kind ' + e.kind}>{kindLabel[e.kind]}</span>
                  <span className="muted time">
                    {new Date(e.created_at).toLocaleString(lang === 'id' ? 'id-ID' : 'en-GB', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </span>
                </div>
                {(e.body || e.value != null) && (
                  <div className="entry-body">
                    {e.value != null && q.param && (
                      <span className="value-pill">
                        {e.value} {b(q.param.unit)}
                      </span>
                    )}
                    {e.body}
                  </div>
                )}
              </li>
            ))}
          </ol>

          {user && (
            <div className="composer">
              <div className="seg small">
                {(['answer', 'comment'] as const).map((k) => (
                  <label key={k} className={kind === k ? 'on' : ''}>
                    <input type="radio" checked={kind === k} onChange={() => setKind(k)} />
                    {k === 'answer' ? t('answer') : t('comment')}
                  </label>
                ))}
              </div>
              <div className="composer-row">
                {kind === 'answer' && q.param && (
                  <label className="value-input">
                    <span>{t('value')}</span>
                    <input type="number" step="any" value={value} onChange={(e) => setValue(e.target.value)} placeholder={String(q.param.default)} />
                    <span className="muted">{b(q.param.unit)}</span>
                  </label>
                )}
                <textarea
                  rows={2}
                  value={body}
                  placeholder={kind === 'answer' ? t('writeAnswer') : t('writeComment')}
                  onChange={(e) => setBody(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit()
                  }}
                />
              </div>
              <div className="row gap wrap">
                <button className="btn primary" onClick={submit} disabled={!body.trim() && !(kind === 'answer' && value !== '')}>
                  {t('send')}
                </button>
                <span className="spacer" />
                {s.status === 'agreed' ? (
                  <button className="btn ghost" onClick={() => add(q.id, 'reopen')}>
                    {t('reopen')}
                  </button>
                ) : (
                  !myAgreed &&
                  (hasAnswer || q.assumption) && (
                    <button className="btn success" onClick={() => add(q.id, 'agree')}>
                      ✓ {hasAnswer ? t('markAgreed') : t('agreeAssumption')}
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  )
}

export function AddQuestion({
  defaultModule,
  onSave,
  onCancel,
  lockModule,
}: {
  defaultModule: ModuleId
  onSave: (m: ModuleId, text: string, by: Answerer) => void
  onCancel: () => void
  lockModule?: boolean
}) {
  const { t, b } = useLang()
  const [m, setM] = useState<ModuleId>(defaultModule)
  const [text, setText] = useState('')
  const [by, setBy] = useState<Answerer>('client')
  return (
    <form
      className="card add-q"
      onSubmit={(e) => {
        e.preventDefault()
        if (text.trim()) onSave(m, text.trim(), by)
      }}
    >
      <label className="field">
        <span>{t('newQuestionText')}</span>
        <textarea autoFocus rows={2} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="row gap wrap">
        {!lockModule && <label className="field inline">
          <span>{t('module')}</span>
          <select value={m} onChange={(e) => setM(e.target.value as ModuleId)}>
            {MODULES.map((x) => (
              <option key={x.id} value={x.id}>
                {b(x.label)}
              </option>
            ))}
          </select>
        </label>}
        <label className="field inline">
          <span>{t('whoAnswers')}</span>
          <select value={by} onChange={(e) => setBy(e.target.value as Answerer)}>
            <option value="client">{t('roleClient')}</option>
            <option value="provider">{t('roleProvider')}</option>
            <option value="both">{t('answerByBoth')}</option>
          </select>
        </label>
        <span className="spacer" />
        <button type="button" className="btn ghost" onClick={onCancel}>
          {t('cancel')}
        </button>
        <button className="btn primary" disabled={!text.trim()}>
          {t('save')}
        </button>
      </div>
    </form>
  )
}
