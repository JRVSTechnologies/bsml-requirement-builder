import { useEffect, useState } from 'react'
import { useLang } from './i18n'
import { useQA } from './store/qa'
import type { Role } from './store/types'
import Home from './pages/Home'
import QA from './pages/QA'
import Demo from './pages/Demo'
import Wireframes from './pages/Wireframes'
import Overview from './pages/Overview'
import { QA_ENABLED } from './features'

export type Route = { page: 'home' | 'qa' | 'wireframes' | 'demo'; arg?: string }

function parseHash(): Route {
  const [page, arg] = location.hash.replace(/^#\/?/, '').split('/')
  if ((page === 'qa' && QA_ENABLED) || page === 'demo' || page === 'wireframes') return { page, arg }
  return { page: 'home' }
}

export function go(page: Route['page'], arg?: string) {
  location.hash = '/' + page + (arg ? '/' + arg : '')
}

export default function App() {
  const { t, lang, setLang } = useLang()
  const { user, setUser, mode, error } = useQA()
  const [route, setRoute] = useState<Route>(parseHash)
  const [picking, setPicking] = useState(false)

  useEffect(() => {
    const on = () => {
      setRoute(parseHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const nav: { id: Route['page']; label: string }[] = [
    { id: 'home', label: t('navHome') },
    ...(QA_ENABLED ? [{ id: 'qa' as const, label: t('navQA') }] : []),
    { id: 'wireframes', label: t('navWireframes') },
    { id: 'demo', label: t('navDemo') },
  ]

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#/">
            <span className="brand-mark">BSML</span>
            <span className="brand-sub">Ops Hub</span>
          </a>
          <nav className="nav">
            {nav.map((n) => (
              <a key={n.id} href={'#/' + n.id} className={route.page === n.id ? 'active' : ''}>
                {n.label}
              </a>
            ))}
          </nav>
          <div className="topbar-right">
            {QA_ENABLED && (
            <span className={'sync ' + mode} title={mode === 'local' ? t('storageLocal') : ''}>
              {mode === 'local' ? t('storageLocalShort') : t('storageShared')}
            </span>
            )}
            {QA_ENABLED && user && (
              <button className="who" onClick={() => setPicking(true)}>
                <span className={'role-dot ' + user.role} />
                {user.name}
              </button>
            )}
            <div className="lang" role="group" aria-label="Language">
              <button className={lang === 'id' ? 'on' : ''} onClick={() => setLang('id')}>
                ID
              </button>
              <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      {QA_ENABLED && mode === 'local' && <div className="banner">{t('storageLocal')}</div>}
      {QA_ENABLED && error && <div className="banner error">{error}</div>}

      <main className="main">
        {route.page === 'home' && (QA_ENABLED ? <Home /> : <Overview />)}
        {route.page === 'qa' && <QA focus={route.arg} />}
        {route.page === 'wireframes' && <Wireframes focus={route.arg} />}
        {route.page === 'demo' && <Demo flow={route.arg} />}
      </main>

      {QA_ENABLED && (!user || picking) && (
        <RolePicker
          initial={user ?? undefined}
          onCancel={user ? () => setPicking(false) : undefined}
          onDone={(name, role) => {
            setUser({ name, role })
            setPicking(false)
          }}
        />
      )}
    </>
  )
}

function RolePicker({
  initial,
  onDone,
  onCancel,
}: {
  initial?: { name: string; role: Role }
  onDone: (name: string, role: Role) => void
  onCancel?: () => void
}) {
  const { t } = useLang()
  const [name, setName] = useState(initial?.name ?? '')
  const [role, setRole] = useState<Role>(initial?.role ?? 'client')
  return (
    <div className="modal-bg">
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault()
          if (name.trim()) onDone(name.trim(), role)
        }}
      >
        <h2>{t('whoAreYou')}</h2>
        <p className="muted">{t('whoAreYouHint')}</p>
        <label className="field">
          <span>{t('yourName')}</span>
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <fieldset className="field">
          <legend>{t('yourSide')}</legend>
          <div className="seg">
            {(['client', 'provider'] as Role[]).map((r) => (
              <label key={r} className={role === r ? 'on' : ''}>
                <input type="radio" name="role" checked={role === r} onChange={() => setRole(r)} />
                <span className={'role-dot ' + r} />
                {r === 'client' ? t('roleClient') : t('roleProvider')}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="row end">
          {onCancel && (
            <button type="button" className="btn ghost" onClick={onCancel}>
              {t('cancel')}
            </button>
          )}
          <button className="btn primary" disabled={!name.trim()}>
            {t('continue')}
          </button>
        </div>
      </form>
    </div>
  )
}
