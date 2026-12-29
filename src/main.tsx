import { createRoot } from 'react-dom/client'
import { localize } from './localizedArchive'
import { preferredLocale } from './i18n'
import { App } from './App'
import './site.css'
import './newsroom.css'
import './dossier.css'
import './issues.css'
import './languages.css'

localize(preferredLocale())
createRoot(document.getElementById('root')!).render(<App/>)
