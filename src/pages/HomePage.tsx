import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  FileSearch,
  Layers3,
  LockKeyhole,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react'
import { ResponsiveAd } from '../components/ads/ResponsiveAd'
import { FileDropzone } from '../components/spreadsheet/FileDropzone'
import { ToolCard } from '../components/tools/ToolCard'
import { Badge } from '../components/ui/Badge'
import { buttonClasses } from '../components/ui/Button'
import { SectionHeading } from '../components/ui/SectionHeading'
import { usePendingFile } from '../context/PendingFileContext'
import {
  popularTools,
  toolsByCategory,
} from '../data/tools'
import { inferFileKind } from '../lib/files'
import { usePageMeta } from '../lib/usePageMeta'
import { cn } from '../lib/utils'

const faqs = [
  {
    question: 'Are my files uploaded to a server?',
    answer:
      'No. DataFix reads and processes CSV and XLSX files inside your browser. Worker threads handle parsing and duplicate analysis locally. No file content is sent to DataFix or to any third party.',
  },
  {
    question: 'How does duplicate detection work?',
    answer:
      'A row is considered a duplicate only when every column matches exactly. Before anything changes, you can review each duplicate set, see how many rows will be removed, and confirm the action. The first occurrence is kept.',
  },
  {
    question: 'Will my original file be changed?',
    answer:
      'No. DataFix keeps the parsed original in memory and applies cleaning actions to a separate working copy. You can undo changes or restore the original at any time before closing the tab.',
  },
  {
    question: 'Can I choose a specific Excel worksheet?',
    answer:
      'Yes. When an XLSX workbook contains more than one sheet, a worksheet selector appears above the preview so you can inspect and clean the correct data.',
  },
  {
    question: 'What is the file size limit?',
    answer:
      'Files can be up to 25 MB and 250,000 data rows. If you have a larger export, split it into smaller files first. Processing happens locally, so available memory also affects very large files.',
  },
  {
    question: 'Are formulas, styles and comments preserved?',
    answer:
      'DataFix works with the displayed cell values. Formulas are not recalculated and workbook styling, comments or merged-cell formatting are not carried into exports. Review the preview before importing the downloaded file.',
  },
  {
    question: 'Do I need an account?',
    answer:
      'No. There is no sign-up, login, file history or cloud storage. Open a tool, choose a file and download your cleaned data.',
  },
]

function HeroUpload() {
  const navigate = useNavigate()
  const { queueFile } = usePendingFile()

  return (
    <div className="relative">
      <div className="absolute -left-3 -top-3 z-10 hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-emerald-800 shadow-sm sm:inline-flex">
        <span className="size-1.5 rounded-full bg-emerald-500" />
        Local-only processing
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_18px_60px_rgba(15,23,42,0.08)] sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-600">
              Start here
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Your file is never uploaded.
            </p>
          </div>
          <div className="flex gap-1.5">
            <Badge tone="slate">CSV</Badge>
            <Badge tone="green">XLSX</Badge>
          </div>
        </div>

        <FileDropzone
          formats={['csv', 'xlsx']}
          compact
          showPrivacy={false}
          onFile={(file) => {
            queueFile(file)
            const kind = inferFileKind(file)
            navigate(kind === 'xlsx' ? '/excel-cleaner' : '/csv-cleaner')
          }}
          title="Drop a spreadsheet to begin"
          description="CSV or Excel up to 25 MB. We will open a preview before making any changes."
        />

        <div className="mt-4 grid grid-cols-3 divide-x divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/70 py-3">
          {[
            { value: '0', label: 'server uploads' },
            { value: '2', label: 'file formats' },
            { value: '100%', label: 'browser based' },
          ].map((stat) => (
            <div key={stat.label} className="px-2 text-center">
              <p className="text-base font-bold tracking-tight text-slate-950">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.32]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #cbd5e1 1px, transparent 0)',
          backgroundSize: '24px 24px',
          maskImage:
            'linear-gradient(to bottom, black, transparent 78%)',
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3 py-1.5 text-xs font-bold text-blue-800">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Clean. Convert. Validate. Import.
          </div>
          <h1 className="mt-6 max-w-2xl text-[2.5rem] font-bold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-[3.4rem]">
            Make every import
            <span className="text-blue-600"> clean the first time.</span>
          </h1>
          <p className="mt-5 max-w-xl text-[16px] leading-7 text-slate-600 sm:text-lg sm:leading-8">
            DataFix prepares CSV and Excel files for the platforms you rely on.
            Preview the data, remove duplicates and download a clean file — all
            without uploading it anywhere.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href="#upload"
              className={buttonClasses({ size: 'lg' })}
            >
              <Upload className="size-4" aria-hidden="true" />
              Clean a file now
            </a>
            <a
              href="#tools"
              className={buttonClasses({
                variant: 'secondary',
                size: 'lg',
              })}
            >
              Explore all tools
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
            {[
              'No sign-up',
              'No uploads',
              'CSV & XLSX',
              'Original preserved',
            ].map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600"
              >
                <Check
                  className="size-3.5 text-blue-600"
                  aria-hidden="true"
                />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div id="upload">
          <HeroUpload />
        </div>
      </div>
    </section>
  )
}

function TrustStrip() {
  return (
    <section className="border-b border-slate-200 bg-slate-50/70">
      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
        {[
          {
            icon: ShieldCheck,
            title: 'Private by design',
            text: 'Files are processed in your browser, never on our servers.',
          },
          {
            icon: Layers3,
            title: 'No hidden edits',
            text: 'Review every row count and duplicate before applying changes.',
          },
          {
            icon: Download,
            title: 'Useful exports',
            text: 'Download cleaned data as CSV or a new XLSX workbook.',
          },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div key={item.title} className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-blue-600">
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs leading-5 text-slate-500">
                  {item.text}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function PopularTools() {
  return (
    <section className="bg-white py-16 sm:py-20" id="tools">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Most useful first"
          title="Popular DataFix tools"
          description="The shortcuts people reach for most when an import refuses to cooperate."
          action={
            <Link
              to="/remove-duplicates"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Start with duplicates
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popularTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </div>
    </section>
  )
}

function CategorySection({
  id,
  eyebrow,
  title,
  description,
  tools,
  tone = 'white',
}: {
  id?: string
  eyebrow: string
  title: string
  description: string
  tools: typeof popularTools
  tone?: 'white' | 'slate'
}) {
  return (
    <section
      id={id}
      className={cn(
        'py-16 sm:py-20',
        tone === 'slate'
          ? 'border-y border-slate-200 bg-slate-50/60'
          : 'bg-white',
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={`${tool.slug}-${tool.name}`} tool={tool} />
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    {
      icon: Upload,
      title: 'Upload or drop a file',
      text: 'Choose a CSV or XLSX workbook. File type, size and structure are checked before reading.',
    },
    {
      icon: FileSearch,
      title: 'Review before changing',
      text: 'See column names, row counts, paginated data and duplicate sets. Confirm any removal.',
    },
    {
      icon: Download,
      title: 'Download clean data',
      text: 'Export the working copy to CSV or XLSX. Restore the original whenever you need it.',
    },
  ]

  return (
    <section id="how-it-works" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How DataFix works"
          title="Three careful steps. No surprises."
          description="DataFix is designed around review, not blind automation. You stay in control of what gets removed and what gets exported."
          align="center"
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <div
                key={step.title}
                className="relative rounded-2xl border border-slate-200 bg-white p-6"
              >
                <span className="absolute right-5 top-5 text-4xl font-bold tracking-tighter text-slate-100">
                  0{index + 1}
                </span>
                <span className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-600/10">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-base font-semibold text-slate-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {step.text}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function PrivacySection() {
  return (
    <section className="border-y border-slate-200 bg-slate-50/70 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 ring-1 ring-inset ring-emerald-600/15">
              <LockKeyhole className="size-3.5" aria-hidden="true" />
              Privacy is the product
            </span>
            <h2 className="mt-5 text-2xl font-bold tracking-[-0.03em] text-slate-950 sm:text-3xl">
              Your customer data should not make a round trip to fix a comma.
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-slate-600">
              DataFix processes files with browser APIs and a local Web Worker.
              There is no upload endpoint, no account and no stored
              file history. Close the tab and the file is gone from the app.
            </p>
            <Link
              to="/privacy"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
            >
              Read the privacy policy
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              What never happens
            </p>
            <ul className="mt-4 space-y-3">
              {[
                'Files are never sent to a DataFix server.',
                'Changes are never applied without a review step.',
                'Original parsed data stays available for restoration.',
                'No account or cloud file history is required to use the tools.',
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
          </div>
        </div>
      </div>
    </section>
  )
}

function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="bg-white py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16 lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
            FAQ
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-slate-950 sm:text-3xl">
            Questions, answered
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Still unsure about a file or a workflow? Send us a note — we read
            every message.
          </p>
          <Link
            to="/contact"
            className={cn(
              buttonClasses({ variant: 'secondary', size: 'sm' }),
              'mt-5',
            )}
          >
            Contact DataFix
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-5 py-4 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/15"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-semibold text-slate-900 sm:text-[15px]">
                    {faq.question}
                  </span>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    {isOpen ? (
                      <Minus className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Plus className="size-3.5" aria-hidden="true" />
                    )}
                  </span>
                </button>
                {isOpen ? (
                  <p className="pb-5 pr-10 text-sm leading-6 text-slate-600">
                    {faq.answer}
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function FinalCta() {
  return (
    <section className="bg-white pb-16 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-slate-950 px-6 py-10 sm:px-10 sm:py-12">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-300">
                <Wand2 className="size-4" aria-hidden="true" />
                Ready when your export is not
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.03em] text-white sm:text-3xl">
                Clean your next import in minutes.
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Drop a file on the homepage or open a dedicated tool. No
                account, no server upload, no risk to your original data.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                to="/csv-cleaner"
                className={buttonClasses({ size: 'lg' })}
              >
                Open CSV Cleaner
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                to="/excel-cleaner"
                className={buttonClasses({ variant: 'dark', size: 'lg' })}
              >
                Open Excel Cleaner
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  usePageMeta(
    'DataFix \u2014 CSV & Excel Cleaner Online | Remove Duplicates, No Upload',
    'Free online CSV and Excel cleaner: remove duplicates, validate CSV files, convert CSV to Excel and compare files. 100% in your browser \u2014 no upload, no sign-up.',
  )

  return (
    <>
      <Hero />
      <TrustStrip />
      <PopularTools />
      <section className="bg-white pb-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ResponsiveAd placement="home" />
        </div>
      </section>
      <CategorySection
        eyebrow="CSV tools"
        title="Work with CSV without the guesswork"
        description="Inspect structure, catch duplicate rows and convert formats before a CSV reaches your CRM, storefront or data warehouse."
        tools={toolsByCategory.csv}
        tone="slate"
      />
      <CategorySection
        eyebrow="Excel tools"
        title="Bring spreadsheets under control"
        description="Open any worksheet, see exactly what was read and export cleaner data as CSV or a new Excel workbook."
        tools={[
          toolsByCategory.excel[0],
          toolsByCategory.csv[2],
          toolsByCategory.excel[1],
        ]}
      />
      <CategorySection
        eyebrow="Migration tools"
        title="Prepare data for its next home"
        description="Reduce formatting friction when data moves between commerce platforms, spreadsheets and import templates."
        tools={[
          toolsByCategory.migration[0],
          toolsByCategory.csv[4],
          toolsByCategory.csv[1],
        ]}
        tone="slate"
      />
      <section className="bg-white py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ResponsiveAd placement="home" />
        </div>
      </section>
      <HowItWorks />
      <PrivacySection />
      <FaqSection />
      <FinalCta />
      <section id="popular-tasks" className="border-y border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-2 text-2xl font-bold text-slate-900">
            Popular tasks, done in your browser
          </h2>
          <p className="mb-6 max-w-2xl text-sm leading-6 text-slate-600">
            Start from the job you actually have. Each tool previews your
            file before anything changes, and none of them uploads it.
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Remove duplicate rows from a CSV',
                text: 'Find exact duplicate rows, review each set, and download the cleaned file.',
                to: '/remove-duplicates',
              },
              {
                title: 'Compare two CSV files',
                text: 'Spot added, removed and unchanged rows between two exports.',
                to: '/compare-csv-files',
              },
              {
                title: 'Convert CSV to Excel',
                text: 'Preview the parsed data, then download a clean XLSX workbook.',
                to: '/csv-to-excel',
              },
              {
                title: 'Validate a CSV before import',
                text: 'Check headers, blank rows, whitespace and ragged rows first.',
                to: '/csv-validator',
              },
              {
                title: 'Move WooCommerce products to Shopify',
                text: 'Map simple products to a Shopify-ready CSV, locally.',
                to: '/woocommerce-to-shopify',
              },
              {
                title: 'Clean an Excel workbook',
                text: 'Choose a sheet, remove blank and duplicate rows, and export.',
                to: '/excel-cleaner',
              },
              {
                title: 'Clean a CSV before importing it',
                text: 'Trim whitespace, drop blank rows and export a tidy file.',
                to: '/csv-cleaner',
              },
              {
                title: 'Convert Excel to CSV',
                text: 'Turn one worksheet into a clean UTF-8 CSV download.',
                to: '/excel-to-csv',
              },
            ].map((task) => (
              <div key={task.to}>
                <h3 className="font-semibold text-slate-800">
                  <Link
                    to={task.to}
                    className="text-blue-700 underline-offset-2 hover:underline"
                  >
                    {task.title}
                  </Link>
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  {task.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
