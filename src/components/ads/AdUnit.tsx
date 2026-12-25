import { useEffect, useRef } from 'react'
import { adsenseClientId, ensureAdsenseScript } from '../../lib/adsense'

interface AdUnitProps {
  /** AdSense slot ID from the AdSense dashboard. Omit for Auto ads. */
  slot?: string
  className?: string
  style?: React.CSSProperties
}

/**
 * Single responsive AdSense unit.
 *
 * - Lazy: the shared adsbygoogle.js loader only runs when this unit is
 *   about to scroll into view (IntersectionObserver, 400px preload).
 * - Initialises exactly once per element (dataset guard), so React
 *   StrictMode double-effects and re-renders cannot double-push.
 * - Reserved min-height on the wrapper prevents layout shift.
 * - Must never be placed inside/over file upload, processing or
 *   download controls — see docs/ADSENSE.md placement rules.
 */
export function AdUnit({ slot, className, style }: AdUnitProps) {
  const client = adsenseClientId()
  const containerRef = useRef<HTMLDivElement>(null)
  const insRef = useRef<HTMLModElement>(null)

  useEffect(() => {
    if (!client) return
    const container = containerRef.current
    const ins = insRef.current
    if (!container || !ins) return

    let cancelled = false
    let observer: IntersectionObserver | null = null

    const initialise = async () => {
      if (cancelled) return
      if (ins.dataset.datafixAdInit === 'true') return
      ins.dataset.datafixAdInit = 'true'
      try {
        await ensureAdsenseScript()
        if (cancelled) return
        ;(window.adsbygoogle = window.adsbygoogle ?? []).push({})
      } catch {
        // Ads must never break content or tools.
      }
    }

    if (typeof IntersectionObserver === 'undefined') {
      void initialise()
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect()
            void initialise()
          }
        },
        { rootMargin: '400px 0px' },
      )
      observer.observe(container)
    }

    return () => {
      cancelled = true
      observer?.disconnect()
    }
  }, [client])

  if (!client) return null

  return (
    <div ref={containerRef} className={className} style={style}>
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={client}
        {...(slot ? { 'data-ad-slot': slot } : {})}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  )
}
