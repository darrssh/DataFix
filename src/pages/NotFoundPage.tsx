import { Link } from 'react-router-dom'
import { ArrowLeft, FileQuestion } from 'lucide-react'
import { buttonClasses } from '../components/ui/Button'
import { usePageMeta } from '../lib/usePageMeta'

export function NotFoundPage() {
  usePageMeta(
    'Page Not Found',
    'The page you requested could not be found. Explore the free DataFix CSV and Excel tools instead.',
    { robots: 'noindex, follow' },
  )

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-white px-4 py-20">
      <div className="max-w-md text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <FileQuestion className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
          404
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-slate-950">
          This page did not import correctly.
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          The address may be old, or the page may have moved. Head back to the
          homepage or open a tool from the navigation.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className={buttonClasses({ size: 'md' })}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to homepage
          </Link>
          <Link
            to="/remove-duplicates"
            className={buttonClasses({ variant: 'secondary', size: 'md' })}
          >
            Remove duplicates
          </Link>
        </div>
      </div>
    </div>
  )
}
