import { useEffect } from 'react'

interface AdSlotProps {
  /** Per-placement slot id from env; falls back to auto ads when unset. */
  slot?: string
  className?: string
}

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

/**
 * Google AdSense slot. Renders nothing until VITE_ADSENSE_CLIENT
 * (ca-pub-XXXXXXXXXXXXXXXX) is configured at build time, so the site stays
 * clean before approval and slots can be placed safely in advance.
 * Never place beside upload / clean / download controls.
 */
export function AdSlot({ slot, className }: AdSlotProps) {
  const env = import.meta.env as unknown as Record<string, string | undefined>
  const client = env.VITE_ADSENSE_CLIENT
  const resolvedSlot = slot ?? env.VITE_ADSENSE_SLOT_ARTICLE

  useEffect(() => {
    if (!client) return
    try {
      const existing = document.querySelector(
        'script[src*="adsbygoogle.js"]',
      )
      if (!existing) {
        const script = document.createElement('script')
        script.async = true
        script.crossOrigin = 'anonymous'
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
          client,
        )}`
        document.head.appendChild(script)
      }
      ;(window.adsbygoogle = window.adsbygoogle ?? []).push({})
    } catch {
      // Ads must never break content.
    }
  }, [client])

  if (!client) return null

  return (
    <div className={className} aria-label="Advertisement">
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={client}
        {...(resolvedSlot ? { 'data-ad-slot': resolvedSlot } : {})}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  )
}
