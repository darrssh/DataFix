import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  DatabaseZap,
  Eye,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react'
import { PageHero } from '../components/layout/PageHero'
import { buttonClasses } from '../components/ui/Button'
import { usePageMeta } from '../lib/usePageMeta'

const principles = [
  {
    icon: Eye,
    title: 'Review before action',
    text: 'We do not quietly delete rows. Duplicate matches, row counts and the effect of every change are visible before confirmation.',
  },
  {
    icon: LockKeyhole,
    title: 'Local by default',
    text: 'DataFix runs entirely in the browser. There is no file upload endpoint, no account and no stored copy of your spreadsheet.',
  },
  {
    icon: ShieldCheck,
    title: 'Original data stays intact',
    text: 'Cleaning happens on a working copy. You can restore the parsed original at any time without reopening the file.',
  },
  {
    icon: Workflow,
    title: 'Built for the next step',
    text: 'Every tool is designed around import preparation: clear fields, predictable exports and fewer surprises in the destination platform.',
  },
]

export function AboutPage() {
  usePageMeta(
    'About DataFix \u2014 Local-First CSV & Excel Cleaning Tools',
    'Why DataFix exists: free, local-first CSV and Excel tools that clean, validate and convert spreadsheets in your browser \u2014 review-first, no uploads, no accounts.',
  )

  return (
    <>
      <PageHero
        eyebrow="About DataFix"
        title="Spreadsheet cleanup should not feel like a leap of faith."
        description="DataFix is a focused utility for the unglamorous work before an import: checking headers, finding duplicate rows, converting formats and making sure the file says what it should."
        breadcrumb="About"
        icon={<DatabaseZap className="size-6" />}
      >
        <Link to="/csv-cleaner" className={buttonClasses({ size: 'md' })}>
          Try the CSV Cleaner
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </PageHero>

      <div className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
                Why we built it
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-slate-950 sm:text-3xl">
                The import is only as good as the file behind it.
              </h2>
              <div className="mt-5 space-y-4 text-[15px] leading-7 text-slate-600">
                <p>
                  A surprising number of product launches, CRM migrations and
                  reporting jobs fail for very ordinary reasons: a duplicated
                  row, a blank header, a comma in the wrong place or a
                  spreadsheet exported from the wrong sheet.
                </p>
                <p>
                  Generic spreadsheet editors can fix these problems, but they
                  are heavy, easy to misuse and not designed to explain what
                  will change. Online converters often ask you to upload private
                  customer data to an unknown server just to remove a duplicate.
                </p>
                <p>
                  DataFix takes a narrower approach: small, deliberate tools
                  that make the state of your data visible, apply changes to a
                  working copy and produce clean CSV or Excel files you can
                  inspect before import.
                </p>
                <p>
                  It is built for operations teams, store owners, analysts
                  and support staff who prepare imports by hand — anyone who
                  needs a trustworthy customer list, order export or product
                  catalogue without uploading it to an unknown server first.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="size-4 text-blue-600"
                  aria-hidden="true"
                />
                <p className="text-sm font-semibold text-slate-900">
                  What DataFix includes today
                </p>
              </div>
              <ul className="mt-4 space-y-3">
                {[
                  'CSV and XLSX upload with file-type validation',
                  'Worksheet selection for multi-sheet workbooks',
                  'Paginated preview with columns and row counts',
                  'Exact duplicate-row detection and review',
                  'Confirmation before duplicate removal',
                  'Cleaned CSV and XLSX downloads',
                ].map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-6 text-slate-700"
                  >
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500">
                Authentication, cloud storage and AI-assisted cleaning are
                intentionally out of scope. Paid plans are on the pricing
                page as a waitlist only — nothing is for sale yet.
              </p>
            </div>
          </div>

          <div className="mt-16">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
              Product principles
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-slate-950 sm:text-3xl">
              Four rules we design around
            </h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {principles.map((principle) => {
                const Icon = principle.icon
                return (
                  <div
                    key={principle.title}
                    className="rounded-2xl border border-slate-200 p-6"
                  >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-semibold text-slate-950">
                      {principle.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {principle.text}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-16 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
                  Under the hood
                </p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">
                  Modern web tools, no server processing
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  The interface is built with React, Vite and TypeScript.
                  PapaParse reads CSV data; SheetJS reads XLSX workbooks. File
                  parsing and duplicate analysis run in a Web Worker so the
                  interface stays responsive while the data stays local.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  'React + TypeScript',
                  'Vite build',
                  'PapaParse CSV engine',
                  'SheetJS XLSX engine',
                  'Web Worker processing',
                  'Tailwind CSS interface',
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-medium text-slate-700"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl bg-slate-950 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="text-xl font-semibold text-white">
                Have a messy import on your desk?
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Start with the file. You can review everything before you
                download.
              </p>
            </div>
            <Link
              to="/remove-duplicates"
              className={buttonClasses({ variant: 'inverse', size: 'md' })}
            >
              Open Remove Duplicates
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
