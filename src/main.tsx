import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initAnalytics } from './lib/analytics.ts'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Plausible (cookieless, on unless VITE_PLAUSIBLE_DOMAIN=off) and GA4
// (only when VITE_GA_MEASUREMENT_ID is configured at build time).
initAnalytics()
