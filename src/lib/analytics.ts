// Privacy-friendly event tracking shared by GA4 (when configured) and
// Plausible. GA4 only loads if VITE_GA_MEASUREMENT_ID is set at build time
// (repo Settings > Secrets and variables > Actions > Variables).
// Plausible is cookieless and loads unless VITE_PLAUSIBLE_DOMAIN is
// explicitly set to "off". Neither service ever receives file contents,
// column names, row values or other spreadsheet data — only the fixed
// event names and coarse parameters used below.

type EventParams = Record<string, string | number | boolean>

interface AnalyticsWindow {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
  plausible?: (
    event: string,
    options?: { props?: EventParams },
  ) => void
}

function analyticsWindow(): AnalyticsWindow {
  return window as unknown as AnalyticsWindow
}

/**
 * Current tool slug derived from the route (e.g. "csv-cleaner"),
 * or "home" / the first path segment. Used as the `tool` event
 * parameter so funnels can be compared per tool without collecting
 * any file information.
 */
export function toolFromPath(pathname: string = window.location.pathname): string {
  const segment = pathname.split('/').filter(Boolean)[0]
  return segment ?? 'home'
}

export function trackEvent(name: string, params?: EventParams): void {
  try {
    const w = analyticsWindow()
    w.gtag?.('event', name, params)
    w.plausible?.(name, params ? { props: params } : undefined)
  } catch {
    // Analytics must never break a tool.
  }
}

function initPlausible(): void {
  const env = import.meta.env as unknown as Record<string, string | undefined>
  const domain = env.VITE_PLAUSIBLE_DOMAIN?.trim()
  if (domain === 'off') return
  try {
    const w = analyticsWindow()
    if (w.plausible) return
    if (document.querySelector('script[src*="plausible.io/js/plausible.js"]')) {
      return
    }
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://plausible.io/js/plausible.js'
    script.setAttribute('data-domain', domain || 'datafix.kannada.life')
    document.head.appendChild(script)
  } catch {
    // Analytics must never break a tool.
  }
}

export function initAnalytics(): void {
  initPlausible()
  const env = import.meta.env as unknown as Record<string, string | undefined>
  const measurementId = env.VITE_GA_MEASUREMENT_ID?.trim()
  if (!measurementId || !measurementId.startsWith('G-')) return
  try {
    const w = analyticsWindow()
    if (w.gtag) return
    w.dataLayer = w.dataLayer ?? []
    w.gtag = (...args: unknown[]) => {
      w.dataLayer?.push(args)
    }
    // Google Consent Mode v2 defaults, set before config: advertising
    // signals start denied in the EEA/UK/Switzerland until the
    // Google-certified CMP (Funding Choices) records a choice there;
    // elsewhere the defaults below apply. See docs/ADSENSE.md.
    w.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      regions: ['EEA', 'UK', 'CH'],
      wait_for_update: 2000,
    })
    w.gtag('consent', 'default', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted',
    })
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
      measurementId,
    )}`
    document.head.appendChild(script)
    w.gtag('js', new Date())
    w.gtag('config', measurementId)
  } catch {
    // Analytics must never break a tool.
  }
}
