import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import App from './App.tsx'
import { LangProvider } from './i18n'
import { QAProvider } from './store/qa'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <QAProvider>
        <App />
      </QAProvider>
    </LangProvider>
  </StrictMode>,
)
