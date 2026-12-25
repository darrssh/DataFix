// Privacy-friendly event tracking shared by GA4 (when configured) and
// Plausible. GA4 only loads if VITE_GA_MEASUREMENT_ID is set at build time
// (repo Settings > Secrets and variables > Actions > Variables).
// Plausible is loaded from main.tsx as before.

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

export function trackEvent(name: string, params?: EventParams): void {
  try {
    const w = analyticsWindow()
    w.gtag?.('event', name, params)
    w.plausible?.(name, params ? { props: params } : undefined)
  } catch {
    // Analytics must never break a tool.
  }
}

export function initAnalytics(): void {
  const env = import.meta.env as unknown as Record<string, string | undefined>
  const measurementId = env.VITE_GA_MEASUREMENT_ID
  if (!measurementId || !measurementId.startsWith('G-')) return
  try {
    const w = analyticsWindow()
    if (w.gtag) return
    w.dataLayer = w.dataLayer ?? []
    w.gtag = (...args: unknown[]) => {
      w.dataLayer?.push(args)
    }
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
