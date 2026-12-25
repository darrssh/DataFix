import { useEffect } from 'react'
import { ensureAdsenseScript } from '../../lib/adsense'

interface AdSenseScriptProps {
  /**
   * When true (default), inject the CMP + adsbygoogle.js scripts into
   * <head> on mount (once only, site-wide via the shared loader).
   * Ad units normally trigger the same loader lazily on visibility,
   * so this component is for pages that want the script as early as
   * a React component safely can provide it.
   */
  eager?: boolean
}

/**
 * Loads the official AdSense script into <head> exactly once, after the
 * Google-certified CMP script when one is configured. Renders nothing
 * and is a no-op until a real VITE_ADSENSE_CLIENT is set at build time.
 */
export function AdSenseScript({ eager = true }: AdSenseScriptProps) {
  useEffect(() => {
    if (!eager) return
    void ensureAdsenseScript()
  }, [eager])
  return null
}
