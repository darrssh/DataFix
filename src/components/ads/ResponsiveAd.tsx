import type { AdPlacement } from '../../lib/adsense'
import { isAdsenseConfigured, resolveAdSlotId } from '../../lib/adsense'
import { AdUnit } from './AdUnit'
import { AdvertisementPlaceholder } from './AdvertisementPlaceholder'

interface ResponsiveAdProps {
  /** Which placement slot to use when no explicit slot is given. */
  placement?: AdPlacement
  /** Explicit AdSense slot ID; overrides the placement env var. */
  slot?: string
  className?: string
}

/**
 * Responsive advertisement block with a visible "Advertisement" label,
 * reserved height (no layout shift) and safe behaviour before approval:
 * renders nothing in production until VITE_ADSENSE_CLIENT holds a real
 * publisher ID, and a dashed placeholder in development only.
 *
 * Place only in editorial space (after intro/content sections, after
 * FAQs, between article sections) — never beside upload, clean or
 * download controls. See docs/ADSENSE.md.
 */
export function ResponsiveAd({
  placement = 'generic',
  slot,
  className,
}: ResponsiveAdProps) {
  if (!isAdsenseConfigured()) {
    return <AdvertisementPlaceholder className={className} />
  }

  const resolvedSlot = resolveAdSlotId(placement, slot)

  return (
    <div
      className={
        'overflow-hidden rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-3 ' +
        (className ?? '')
      }
      aria-label="Advertisement"
      role="complementary"
    >
      <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
        Advertisement
      </p>
      <div className="min-h-[120px] sm:min-h-[250px]">
        <AdUnit slot={resolvedSlot} />
      </div>
    </div>
  )
}
