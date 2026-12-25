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

// GA4 (only when VITE_GA_MEASUREMENT_ID is configured at build time).
initAnalytics()

// Plausible.io analytics – keep it lightweight and privacy‑first.
var e=document.createElement('script');
e.type='text/javascript';
e.async=!0;
e.src='https://plausible.io/js/plausible.js';
e.setAttribute('data-domain','datafix.kannada.life');
document.head.appendChild(e);