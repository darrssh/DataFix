import { Link } from 'react-router-dom'
import { ArrowRight, Mail } from 'lucide-react'
import { PageHero } from './PageHero'
import type { ReactNode } from 'react'
import { slugify } from '../../lib/utils'

export interface LegalSection {
  title: string
  paragraphs?: string[]
  bullets?: string[]
}

interface LegalPageProps {
  eyebrow: string
  title: string
  description: string
  updated: string
  icon?: ReactNode
  sections: LegalSection[]
}

export function LegalPage({
  eyebrow,
  title,
  description,
  updated,
  icon,
  sections,
}: LegalPageProps) {
  return (
    <>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        description={description}
        breadcrumb={title}
        icon={icon}
      >
        <p className="text-xs font-medium text-slate-500">
          Effective date: {updated}
        </p>
      </PageHero>

      <div className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-16">
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                On this page
              </p>
              <nav className="mt-3 space-y-1" aria-label="Page sections">
                {sections.map((section) => (
                  <a
                    key={section.title}
                    href={`#${slugify(section.title)}`}
                    className="block rounded-lg px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-950"
                  >
                    {section.title}
                  </a>
                ))}
              </nav>
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <Mail className="size-3.5 text-blue-600" aria-hidden="true" />
                  Questions?
                </p>
                <p className="mt-1.5 text-xs leading-5 text-slate-500">
                  Email support@kannada.life or use the contact page.
                </p>
                <Link
                  to="/contact"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700"
                >
                  Contact us
                  <ArrowRight className="size-3" aria-hidden="true" />
                </Link>
              </div>
            </aside>

            <div className="max-w-3xl">
              <div className="space-y-10">
                {sections.map((section, index) => (
                  <section
                    key={section.title}
                    id={slugify(section.title)}
                    className="scroll-mt-24"
                  >
                    <h2 className="text-lg font-semibold tracking-tight text-slate-950">
                      {index + 1}. {section.title}
                    </h2>
                    {section.paragraphs?.map((paragraph) => (
                      <p
                        key={paragraph.slice(0, 60)}
                        className="mt-3 text-sm leading-7 text-slate-600"
                      >
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets ? (
                      <ul className="mt-3 space-y-2">
                        {section.bullets.map((item) => (
                          <li
                            key={item}
                            className="flex gap-2.5 text-sm leading-7 text-slate-600"
                          >
                            <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-blue-400" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </section>
                ))}
              </div>

              <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-xs leading-6 text-slate-500">
                This page describes the Phase 1 DataFix application. It does not
                replace legal advice for your organisation. Review the policy
                again when cloud storage, accounts or additional integrations
                are introduced.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
