import { Check } from 'lucide-react'
import { trackEvent } from '../lib/analytics'
import { usePageMeta } from '../lib/usePageMeta'

const WAITLIST_HREF =
  'mailto:support@kannada.life?subject=' +
  encodeURIComponent('DataFix Pro waitlist')

interface Tier {
  name: string
  price: string
  period: string
  status: string
  highlight?: boolean
  features: string[]
  cta: string
}

const tiers: Tier[] = [
  {
    name: 'Free',
    price: '\u20B90',
    period: 'forever',
    status: 'Available now',
    features: [
      'All core tools: CSV Cleaner, Excel Cleaner, Excel to CSV',
      'Remove duplicates, CSV validator, CSV to Excel',
      'Compare CSV files and WooCommerce to Shopify converter',
      'Up to 25 MB and 250,000 rows per file',
      '100% local processing - no upload, no account',
    ],
    cta: 'Open the free tools',
  },
  {
    name: 'DataFix Pro',
    price: '\u20B9199',
    period: '/month (planned)',
    status: 'Coming soon - join the waitlist',
    highlight: true,
    features: [
      'Everything in Free, plus:',
      'Bulk processing - clean many files in one run',
      'Advanced duplicate detection by selected columns, case/whitespace rules',
      'Higher file and row limits',
      'Detailed import error reports (e.g. Shopify CSV pre-flight checks)',
      'Priority support by email',
    ],
    cta: 'Join the Pro waitlist',
  },
  {
    name: 'Business',
    price: '\u20B9599',
    period: '/month (planned)',
    status: 'Coming soon - join the waitlist',
    features: [
      'Everything in Pro, plus:',
      'Batch WooCommerce to Shopify migration assistant',
      'Custom column mapping for repeat imports',
      'Multiple-file comparison and scheduled checks (planned)',
      'Team-ready exports and reporting',
    ],
    cta: 'Join the Business waitlist',
  },
]

const faqs = [
  {
    question: 'Is DataFix still free?',
    answer:
      'Yes. The core tools stay free with the current 25 MB / 250,000-row limits. Paid plans will add bulk and advanced features; they will not move existing core functionality behind a paywall.',
  },
  {
    question: 'When will Pro launch?',
    answer:
      'Pro and Business are planned, not yet for sale. Joining the waitlist is a single email - no card, no commitment - and waitlist members get first access and launch pricing.',
  },
  {
    question: 'Will there be an API?',
    answer:
      'An usage-based developer API for automated CSV cleaning and conversion is on the roadmap after the subscription plans. Tell us your use case by email if you need it sooner.',
  },
  {
    question: 'Why local processing?',
    answer:
      'Your files are parsed and cleaned inside your browser tab. Nothing is uploaded to a server, so customer lists, order exports and catalogues stay on your device.',
  },
]

export function PricingPage() {
  usePageMeta(
    'Pricing \u2014 Free CSV & Excel Tools, DataFix Pro Coming Soon',
    'DataFix core tools are free. DataFix Pro (\u20B9199/month, planned) adds bulk processing, advanced duplicate detection and higher limits. Join the waitlist by email.',
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Simple pricing
        </h1>
        <p className="mt-4 leading-7 text-slate-600">
          The core CSV and Excel tools are free forever and process files
          locally in your browser. Paid plans are in development and add
          bulk, advanced and migration features - join the waitlist to be
          notified at launch.
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {tiers.map((tier) => (
          <section
            key={tier.name}
            aria-label={tier.name}
            className={
              tier.highlight
                ? 'rounded-3xl border-2 border-blue-600 bg-white p-6 shadow-sm'
                : 'rounded-3xl border border-slate-200 bg-white p-6'
            }
          >
            <h2 className="text-lg font-semibold text-slate-900">{tier.name}</h2>
            <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-500">
              {tier.status}
            </p>
            <p className="mt-4">
              <span className="text-3xl font-bold text-slate-950">
                {tier.price}
              </span>{' '}
              <span className="text-sm text-slate-500">{tier.period}</span>
            </p>
            <ul className="mt-5 space-y-2.5">
              {tier.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2 text-sm leading-6 text-slate-700"
                >
                  <Check className="mt-1 size-4 shrink-0 text-blue-600" aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
            {tier.name === 'Free' ? (
              <a
                href="/csv-cleaner"
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white"
              >
                {tier.cta}
              </a>
            ) : (
              <a
                href={WAITLIST_HREF}
                onClick={() =>
                  trackEvent('upgrade_click', { plan: tier.name })
                }
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {tier.cta}
              </a>
            )}
          </section>
        ))}
      </div>

      <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-6 text-slate-500">
        Developer API (usage-based automated CSV cleaning and conversion) is
        planned after the subscription plans launch.
      </p>

      <section aria-labelledby="pricing-faq" className="mx-auto mt-12 max-w-3xl">
        <h2 id="pricing-faq" className="text-xl font-semibold text-slate-900">
          Pricing FAQs
        </h2>
        <div className="mt-4 space-y-2">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3"
            >
              <summary className="cursor-pointer text-sm font-medium text-slate-800">
                {faq.question}
              </summary>
              <p className="mt-2 text-sm leading-6 text-slate-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
