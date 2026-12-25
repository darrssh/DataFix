interface AdvertisementPlaceholderProps {
  className?: string
}

/**
 * Development-only visual placeholder shown where an ad will appear once
 * AdSense is configured. Renders nothing in production and never loads
 * a fake/broken ad unit.
 */
export function AdvertisementPlaceholder({
  className,
}: AdvertisementPlaceholderProps) {
  if (!import.meta.env.DEV) return null
  return (
    <div
      aria-hidden="true"
      className={
        'flex min-h-[120px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-xs font-medium text-slate-500 ' +
        (className ?? '')
      }
    >
      Advertisement placeholder — set VITE_ADSENSE_CLIENT after AdSense
      approval to enable ads here (see docs/ADSENSE.md).
    </div>
  )
}
