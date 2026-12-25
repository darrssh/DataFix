import { Link } from 'react-router-dom'
import { LockKeyhole, ShieldCheck } from 'lucide-react'
import { Logo } from '../ui/Logo'

const currentYear = new Date().getFullYear()

const footerGroups = [
  {
    title: 'Clean & convert',
    links: [
      { label: 'CSV Cleaner', to: '/csv-cleaner' },
      { label: 'Excel Cleaner', to: '/excel-cleaner' },
      { label: 'Remove Duplicates', to: '/remove-duplicates' },
      { label: 'CSV to Excel', to: '/csv-to-excel' },
      { label: 'Excel to CSV', to: '/excel-to-csv' },
    ],
  },
  {
    title: 'Validate & compare',
    links: [
      { label: 'CSV Validator', to: '/csv-validator' },
      { label: 'Compare CSV Files', to: '/compare-csv-files' },
      { label: 'WooCommerce to Shopify', to: '/woocommerce-to-shopify' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Privacy choices', to: '/privacy#consent-in-the-eea-uk-and-switzerland' },
      { label: 'Terms of Service', to: '/terms' },
      { label: 'Blog', to: '/blog' },
      { label: 'Pricing', to: '/pricing' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50/80">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
              A local-first toolkit for cleaning, validating and converting
              CSV and Excel files before you import them anywhere.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Files stay on your device
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  {group.title}
                </p>
                <ul className="mt-3 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.to + link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-slate-600 transition-colors hover:text-blue-700"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            © {currentYear} DataFix. Built for cleaner imports.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            No uploads. No accounts. No file storage.
          </p>
        </div>
      </div>
    </footer>
  )
}
