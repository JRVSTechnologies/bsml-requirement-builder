import { useLang } from '../i18n'
import Procurement from './demo/Procurement'
import Fuel from './demo/Fuel'

export default function Demo({ flow }: { flow?: string }) {
  const { t } = useLang()
  const cur = flow === 'fuel' ? 'fuel' : 'procurement'
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="kicker">{t('demoTitle').toUpperCase()}</div>
          <h1>{cur === 'fuel' ? t('flowFuel') : t('flowProcurement')}</h1>
          <p className="muted">{t('demoBody')}</p>
        </div>
        <div className="tabs">
          <a href="#/demo/procurement" className={cur === 'procurement' ? 'on' : ''}>
            {t('flowProcurement')}
          </a>
          <a href="#/demo/fuel" className={cur === 'fuel' ? 'on' : ''}>
            {t('flowFuel')}
          </a>
        </div>
      </div>
      {cur === 'fuel' ? <Fuel key="fuel" /> : <Procurement key="proc" />}
    </div>
  )
}
