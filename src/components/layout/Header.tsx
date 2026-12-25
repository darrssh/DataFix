import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  ChevronDown,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react'
import { toolsByCategory } from '../../data/tools'
import { cn } from '../../lib/utils'
import { Badge } from '../ui/Badge'
import { buttonClasses } from '../ui/Button'
import { Logo } from '../ui/Logo'

const primaryLinks = [
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'Blog', to: '/blog' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export function Header() {
  const [toolsOpen, setToolsOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const toolsRef = useRef<HTMLDivElement>(null)
  const [menuLocationKey, setMenuLocationKey] = useState(location.key)

  if (menuLocationKey !== location.key) {
    setMenuLocationKey(location.key)
    setToolsOpen(false)
    setMobileOpen(false)
  }

  useEffect(() => {
    if (!toolsOpen) return

    const handlePointerDown = (event: MouseEvent) => {
      if (
        toolsRef.current &&
        !toolsRef.current.contains(event.target as Node)
      ) {
        setToolsOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setToolsOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [toolsOpen])

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav
          className="ml-4 hidden items-center gap-1 lg:flex"
          aria-label="Main navigation"
        >
          <div ref={toolsRef} className="relative">
            <button
              type="button"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/15"
              aria-expanded={toolsOpen}
              aria-haspopup="true"
              onClick={() => setToolsOpen((open) => !open)}
            >
              Tools
              <ChevronDown
                className={cn(
                  'size-4 transition-transform',
                  toolsOpen && 'rotate-180',
                )}
                aria-hidden="true"
              />
            </button>

            {toolsOpen ? (
              <div className="absolute left-0 top-[calc(100%+10px)] w-[680px] rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.12)]">
                <div className="grid grid-cols-3 gap-5">
                  {(
                    Object.keys(toolsByCategory) as Array<
                      keyof typeof toolsByCategory
                    >
                  ).map((category) => (
                    <div key={category}>
                      <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                        {category === 'csv'
                          ? 'CSV tools'
                          : category === 'excel'
                            ? 'Excel tools'
                            : 'Migration'}
                      </p>
                      <div className="space-y-0.5">
                        {toolsByCategory[category].map((tool) => {
                          const Icon = tool.icon
                          return (
                            <Link
                              key={`${tool.slug}-${tool.name}`}
                              to={tool.href}
                              className="flex items-start gap-2.5 rounded-lg px-2 py-2.5 transition-colors hover:bg-slate-50"
                            >
                              <Icon
                                className="mt-0.5 size-4 shrink-0 text-blue-600"
                                aria-hidden="true"
                              />
                              <span>
                                <span className="block text-sm font-medium text-slate-900">
                                  {tool.name}
                                </span>
                                <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
                                  {tool.formats}
                                </span>
                              </span>
                            </Link>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                  <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                    <ShieldCheck
                      className="size-4 text-emerald-600"
                      aria-hidden="true"
                    />
                    Every tool runs locally in your browser.
                  </span>
                  <Link
                    to="/csv-cleaner"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Start cleaning
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : null}
          </div>

          {primaryLinks.map((link) =>
            link.to.startsWith('/#') ? (
              <Link
                key={link.to}
                to={link.to}
                className="inline-flex h-10 items-center rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/15"
              >
                {link.label}
              </Link>
            ) : (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'inline-flex h-10 items-center rounded-lg px-3 text-sm font-medium transition-colors hover:bg-slate-50 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/15',
                    isActive ? 'text-blue-700' : 'text-slate-600',
                  )
                }
              >
                {link.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden sm:block">
            <Link
              to="/remove-duplicates"
              className={buttonClasses({ size: 'sm' })}
            >
              Open a tool
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/15 lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-slate-200 bg-white lg:hidden">
          <div className="mx-auto max-h-[calc(100vh-72px)] max-w-7xl overflow-y-auto px-4 py-5 sm:px-6">
            <div className="space-y-6">
              {(
                Object.keys(toolsByCategory) as Array<
                  keyof typeof toolsByCategory
                >
              ).map((category) => (
                <div key={category}>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    {category === 'csv'
                      ? 'CSV tools'
                      : category === 'excel'
                        ? 'Excel tools'
                        : 'Migration'}
                  </p>
                  <div className="grid gap-1 sm:grid-cols-2">
                    {toolsByCategory[category].map((tool) => {
                      const Icon = tool.icon
                      return (
                        <Link
                          key={`${tool.slug}-${tool.name}`}
                          to={tool.href}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Icon
                            className="size-4 text-blue-600"
                            aria-hidden="true"
                          />
                          {tool.name}
                          {tool.badge ? (
                            <Badge tone="violet" className="ml-auto">
                              {tool.badge}
                            </Badge>
                          ) : null}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              ))}
              <div className="border-t border-slate-100 pt-4">
                <div className="grid gap-1 sm:grid-cols-2">
                  {primaryLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}
