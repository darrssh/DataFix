import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { AdSenseScript } from '../ads/AdSenseScript'
import { Footer } from './Footer'
import { Header } from './Header'

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        document
          .querySelector(hash)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 0)
      return () => window.clearTimeout(timer)
    }

    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <ScrollManager />
      {/* Loads adsbygoogle.js into <head> once a real publisher ID is
          configured (site verification); renders no ad units by itself. */}
      <AdSenseScript />
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-blue-600 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="flex min-h-[55vh] items-center justify-center">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                <Loader2
                  className="size-4 animate-spin text-blue-600"
                  aria-hidden="true"
                />
                Loading tool…
              </div>
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
