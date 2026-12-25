import { useEffect } from 'react'
import { ChevronRight, LockKeyhole, ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ToolDefinition } from '../../data/tools'
import { tools } from '../../data/tools'
import { toolFaqs } from '../../data/toolFaqs'

const TOOL_GUIDES: Record<string, { href: string; label: string }> = {
  'csv-cleaner': {
    href: '/blog/remove-duplicates-csv',
    label: 'Guide: remove duplicate rows from CSV without losing data',
  },
  'excel-cleaner': {
    href: '/blog/remove-duplicates-csv',
    label: 'Guide: remove duplicate rows from CSV without losing data',
  },
  'excel-to-csv': {
    href: '/blog/excel-to-csv-guide',
    label: 'Guide: convert Excel to CSV without losing data',
  },
  'remove-duplicates': {
    href: '/blog/remove-duplicates-csv',
    label: 'Guide: remove duplicate rows without losing data',
  },
  'csv-validator': {
    href: '/blog/validate-csv-before-shopify-import',
    label: 'Guide: validate a CSV before importing into Shopify',
  },
  'compare-csv-files': {
    href: '/blog/compare-csv-files',
    label: 'Guide: comparing two CSV files, privacy-first',
  },
  'woocommerce-to-shopify': {
    href: '/blog/woocommerce-shopify',
    label: 'Guide: WooCommerce to Shopify product CSV migration',
  },
}
import { ResponsiveAd } from '../ads/ResponsiveAd'
import { trackEvent } from '../../lib/analytics'

const TOOL_SAMPLES: Record<
  string,
  Array<{ href: string; label: string }>
> = {
  'csv-cleaner': [
    { href: '/samples/customers.csv', label: 'customers.csv - contains duplicate rows' },
  ],
  'excel-cleaner': [
    { href: '/samples/orders.xlsx', label: 'orders.xlsx - two sheets, duplicates in Orders' },
  ],
  'excel-to-csv': [
    { href: '/samples/orders.xlsx', label: 'orders.xlsx - convert the Orders or Lookup sheet' },
  ],
  'remove-duplicates': [
    { href: '/samples/customers.csv', label: 'customers.csv - three repeated rows' },
    { href: '/samples/orders.xlsx', label: 'orders.xlsx - duplicates in the Orders sheet' },
  ],
  'csv-validator': [
    { href: '/samples/customers.csv', label: 'customers.csv - duplicates to spot in the report' },
  ],
  'csv-to-excel': [
    { href: '/samples/customers.csv', label: 'customers.csv - preview, then download XLSX' },
  ],
  'compare-csv-files': [
    { href: '/samples/orders-before.csv', label: 'orders-before.csv - the "before" file' },
    { href: '/samples/orders-after.csv', label: 'orders-after.csv - the "after" file' },
  ],
  'woocommerce-to-shopify': [
    {
      href: '/samples/woocommerce-products.csv',
      label: 'woocommerce-products.csv - simple and variable rows',
    },
  ],
}
import { Badge } from '../ui/Badge'
import { ToolCard } from './ToolCard'

interface ToolPageShellProps {
  tool: ToolDefinition
  children: ReactNode
  aside?: ReactNode
}

export function ToolPageShell({ tool, children, aside }: ToolPageShellProps) {
  const Icon = tool.icon
  const related = tools
    .filter(
      (item) =>
        item.slug !== tool.slug && item.category === tool.category,
    )
    .slice(0, 3)
  const fallbackRelated = tools
    .filter((item) => item.slug !== tool.slug)
    .slice(0, 3)
  const relatedTools = related.length > 0 ? related : fallbackRelated
  const faqs = toolFaqs[tool.slug] ?? []
  const samples = TOOL_SAMPLES[tool.slug] ?? []
  const guide = TOOL_GUIDES[tool.slug]

  useEffect(() => {
    trackEvent('tool_open', { tool: tool.slug })
  }, [tool.slug])

  return (
    <div className="bg-slate-50/50">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex items-center gap-1.5 text-xs text-slate-500"
          >
            <Link to="/" className="hover:text-blue-700">
              Home
            </Link>
            <ChevronRight className="size-3" aria-hidden="true" />
            <Link to="/#tools" className="hover:text-blue-700">
              Tools
            </Link>
            <ChevronRight className="size-3" aria-hidden="true" />
            <span className="font-medium text-slate-700">{tool.name}</span>
          </nav>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm sm:flex">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="blue">
                    {tool.category === 'csv'
                      ? 'CSV tool'
                      : tool.category === 'excel'
                        ? 'Excel tool'
                        : 'Migration tool'}
                  </Badge>
                  <span className="text-xs font-medium text-slate-500">
                    {tool.formats}
                  </span>
                </div>
                <h1 className="mt-2 text-3xl font-bold tracking-[-0.035em] text-slate-950 sm:text-4xl">
                  {tool.heading}
                </h1>
                <p className="mt-2 max-w-2xl text-[15px] leading-7 text-slate-600">
                  {tool.description}
                </p>
                <p className="mt-2 max-w-2xl text-[15px] leading-7 text-slate-600">
                  {tool.intro}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Private by default
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_310px]">
          <div className="min-w-0">{children}</div>

          <aside className="space-y-5">
            {aside}

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <LockKeyhole className="size-4" aria-hidden="true" />
                </span>
                <p className="text-sm font-semibold text-slate-900">
                  Local processing
                </p>
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-600">
                Your file is read inside this browser tab. DataFix does not
                send, store or copy your spreadsheet to a server.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                How this tool works
              </h2>
              <ol className="mt-3 space-y-3 text-xs leading-5 text-slate-600">
                <li className="flex gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-700">
                    1
                  </span>
                  Upload a file and choose the worksheet if needed.
                </li>
                <li className="flex gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-700">
                    2
                  </span>
                  Review row counts, preview data and duplicate matches.
                </li>
                <li className="flex gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-700">
                    3
                  </span>
                  Confirm changes, then download CSV or XLSX.
                </li>
              </ol>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                Related tools
              </h2>
              <div className="mt-3 space-y-2">
                {relatedTools.map((item) => (
                  <ToolCard key={item.slug} tool={item} compact />
                ))}
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          {samples.length > 0 ? (
            <section
              aria-labelledby="sample-data-heading"
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <h2
                id="sample-data-heading"
                className="text-base font-semibold text-slate-900"
              >
                Try with sample data
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                No file handy? Download a sample, then drop it into the tool
                above to see the workflow.
              </p>
              <ul className="mt-3 space-y-2">
                {samples.map((sample) => (
                  <li key={sample.href}>
                    <a
                      href={sample.href}
                      download
                      className="text-sm font-medium text-blue-700 underline hover:text-blue-900"
                    >
                      {sample.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {guide ? (
            <section
              aria-labelledby="tool-guide-heading"
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <h2
                id="tool-guide-heading"
                className="text-base font-semibold text-slate-900"
              >
                Learn more
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                A step-by-step walkthrough with pitfalls to avoid:
              </p>
              <p className="mt-3">
                <Link
                  to={guide.href}
                  className="text-sm font-medium text-blue-700 underline hover:text-blue-900"
                >
                  {guide.label}
                </Link>
              </p>
            </section>
          ) : null}

          {faqs.length > 0 ? (
            <section
              aria-labelledby="tool-faq-heading"
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <h2
                id="tool-faq-heading"
                className="text-base font-semibold text-slate-900"
              >
                {tool.name} FAQs
              </h2>
              <div className="mt-3 space-y-2">
                {faqs.map((faq) => (
                  <details
                    key={faq.question}
                    className="group rounded-xl border border-slate-200 px-4 py-3"
                  >
                    <summary className="cursor-pointer text-sm font-medium text-slate-800">
                      {faq.question}
                    </summary>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        {/* Advertisement after all explanatory content — never inside or
            beside the upload/workbench/download UI above. */}
        <div className="mt-8">
          <ResponsiveAd placement="tool" />
        </div>
      </div>
    </div>
  )
}
