import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface PageHeroProps {
  eyebrow: string
  title: string
  description: string
  icon?: ReactNode
  children?: ReactNode
  breadcrumb?: string
}

export function PageHero({
  eyebrow,
  title,
  description,
  icon,
  children,
  breadcrumb,
}: PageHeroProps) {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex items-center gap-1.5 text-xs text-slate-500"
        >
          <Link to="/" className="hover:text-blue-700">
            Home
          </Link>
          <ChevronRight className="size-3" aria-hidden="true" />
          <span className="font-medium text-slate-700">
            {breadcrumb ?? title}
          </span>
        </nav>
        <div className="flex items-start gap-4">
          {icon ? (
            <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 sm:flex">
              {icon}
            </span>
          ) : null}
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
              {eyebrow}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-[-0.035em] text-slate-950 sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-[15px] leading-7 text-slate-600 sm:text-base">
              {description}
            </p>
            {children ? <div className="mt-5">{children}</div> : null}
          </div>
        </div>
      </div>
    </section>
  )
}
