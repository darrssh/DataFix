import { ResponsiveAd } from './ResponsiveAd'

interface AdSlotProps {
  /** Per-placement slot id; falls back to the article slot env var. */
  slot?: string
  className?: string
}

/**
 * @deprecated Use ResponsiveAd (placement="article") instead.
 * Kept as a thin alias so existing imports keep working.
 */
export function AdSlot({ slot, className }: AdSlotProps) {
  return (
    <ResponsiveAd placement="article" slot={slot} className={className} />
  )
}
