import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource-variable/source-serif-4'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource-variable/eb-garamond'
import './styles.css'
import './appearance.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
