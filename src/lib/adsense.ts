// Central Google AdSense configuration + loader.
//
// Everything here is dormant until a *real* publisher ID is supplied at
// build time via VITE_ADSENSE_CLIENT (GitHub repo Variables, see
// docs/ADSENSE.md). Invalid/placeholder values (e.g. ca-pub-XXX…) are
// treated as "not configured" so no fake ads or broken scripts ever load.

export type AdPlacement = 'home' | 'tool' | 'article' | 'generic'

type EnvRecord = Record<string, string | undefined>

function envVars(): EnvRecord {
  return import.meta.env as unknown as EnvRecord
}

/** True only for a syntactically real publisher ID: ca-pub-<16 digits>. */
export function isValidAdsensePublisherId(value: string | undefined): boolean {
  if (!value) return false
  return /^ca-pub-\d{16}$/.test(value.trim())
}

/** Configured publisher ID, or '' when unset/invalid/placeholder. */
export function adsenseClientId(env: EnvRecord = envVars()): string {
  const raw = env.VITE_ADSENSE_CLIENT?.trim()
  return raw && isValidAdsensePublisherId(raw) ? raw : ''
}

export function isAdsenseConfigured(env: EnvRecord = envVars()): boolean {
  return adsenseClientId(env) !== ''
}

/**
 * Phase gate for *rendering ad units*.
 *
 * Phase 1 (verification/review): VITE_ADSENSE_CLIENT is set so the
 * adsbygoogle.js script loads in <head> (ownership verification), but
 * VITE_ADSENSE_ENABLE_UNITS is unset — ResponsiveAd renders nothing, so
 * visitors/reviewers never see empty reserved ad boxes.
 *
 * Phase 2 (site Ready + CMP configured): set
 * VITE_ADSENSE_ENABLE_UNITS=true and ad units render normally.
 */
export function adsServingEnabled(env: EnvRecord = envVars()): boolean {
  return (
    isAdsenseConfigured(env) &&
    env.VITE_ADSENSE_ENABLE_UNITS?.trim() === 'true'
  )
}

const SLOT_ENV_KEYS: Record<AdPlacement, string[]> = {
  home: ['VITE_ADSENSE_SLOT_HOME'],
  tool: ['VITE_ADSENSE_SLOT_TOOL'],
  article: ['VITE_ADSENSE_SLOT_ARTICLE'],
  generic: ['VITE_ADSENSE_SLOT_ARTICLE'],
}

/**
 * Resolve the slot ID for a placement. An explicit slot always wins.
 * Unset slots fall back to auto-ads behaviour (no data-ad-slot attribute),
 * which is what AdSense recommends until manual slots are created.
 */
export function resolveAdSlotId(
  placement: AdPlacement = 'generic',
  explicitSlot?: string,
  env: EnvRecord = envVars(),
): string | undefined {
  const explicit = explicitSlot?.trim()
  if (explicit) return explicit
  for (const key of SLOT_ENV_KEYS[placement]) {
    const value = env[key]?.trim()
    if (value) return value
  }
  return undefined
}

/**
 * Google-certified CMP script URL (Funding Choices message script).
 * Only loads when VITE_GOOGLE_CMP_SCRIPT_URL is set to an https URL —
 * never derived or fabricated. Create the message in Funding Choices,
 * copy its script URL here, and it loads *before* adsbygoogle.js.
 */
export function googleCmpScriptUrl(env: EnvRecord = envVars()): string {
  const raw = env.VITE_GOOGLE_CMP_SCRIPT_URL?.trim()
  if (!raw) return ''
  return raw.startsWith('https://') ? raw : ''
}

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

let cmpPromise: Promise<void> | null = null
let adsensePromise: Promise<void> | null = null

function injectScriptOnce(
  id: string,
  src: string,
): Promise<void> {
  return new Promise((resolve) => {
    if (document.getElementById(id)) {
      resolve()
      return
    }
    const script = document.createElement('script')
    script.id = id
    script.async = true
    script.crossOrigin = 'anonymous'
    script.src = src
    script.onload = () => resolve()
    script.onerror = () => resolve()
    document.head.appendChild(script)
  })
}

/** Load the certified CMP (if configured) exactly once, before AdSense. */
export function ensureGoogleCmp(): Promise<void> {
  const url = googleCmpScriptUrl()
  if (!url) return Promise.resolve()
  cmpPromise ??= injectScriptOnce('datafix-google-cmp', url)
  return cmpPromise
}

/**
 * Load adsbygoogle.js exactly once (plus the CMP script first, when
 * configured). Safe no-op when AdSense is not configured. Never throws:
 * ad infrastructure must not break file tools.
 */
export function ensureAdsenseScript(): Promise<void> {
  const client = adsenseClientId()
  if (!client) return Promise.resolve()
  adsensePromise ??= (async () => {
    if (!googleCmpScriptUrl() && import.meta.env.DEV) {
      console.warn(
        '[DataFix] AdSense is enabled without a Google-certified CMP ' +
          'script (VITE_GOOGLE_CMP_SCRIPT_URL). Configure a Funding ' +
          'Choices message before serving ads to EEA/UK/CH visitors — ' +
          'see docs/ADSENSE.md.',
      )
    }
    await ensureGoogleCmp()
    // The static verification snippet in index.html <head> already loads
    // adsbygoogle.js on every page. Adopt it instead of injecting a
    // second copy (duplicate loads are refused/warned by AdSense).
    if (
      document.querySelector(
        'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]',
      )
    ) {
      return
    }
    await injectScriptOnce(
      'datafix-adsense-script',
      `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`,
    )
  })()
  return adsensePromise
}
