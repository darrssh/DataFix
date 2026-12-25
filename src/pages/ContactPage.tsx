import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Clock3,
  Copy,
  Mail,
  MessageSquareText,
  Send,
  ShieldCheck,
} from 'lucide-react'
import { PageHero } from '../components/layout/PageHero'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { usePageMeta } from '../lib/usePageMeta'

const supportEmail = 'support@kannada.life'

export function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState('Product question')
  const [message, setMessage] = useState('')
  const [openedMailClient, setOpenedMailClient] = useState(false)
  const [copied, setCopied] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  usePageMeta(
    'Contact DataFix \u2014 Support for CSV & Excel Tools',
    'Contact DataFix for help with CSV and Excel cleaning tools, feature requests or privacy questions. We reply by email \u2014 no account or ticket system needed.',
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailPattern.test(email.trim())) {
      setFormError(
        'Please enter a valid email address so we can reply to you.',
      )
      document.getElementById('contact-email')?.focus()
      return
    }
    if (message.trim().length < 10) {
      setFormError(
        'Please add a little more detail (at least 10 characters) — which tool, file type, and what happened.',
      )
      document.getElementById('contact-message')?.focus()
      return
    }
    setFormError(null)
    const subject = `[DataFix] ${topic}${name ? ` — ${name}` : ''}`
    const body = [
      `Name: ${name || 'Not provided'}`,
      `Reply to: ${email || 'Not provided'}`,
      `Topic: ${topic}`,
      '',
      message,
    ].join('\n')
    window.location.href = `mailto:${supportEmail}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`
    setOpenedMailClient(true)
  }

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(supportEmail)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Tell us what the import is doing wrong."
        description="Questions, bug reports and workflow ideas are welcome. DataFix is a small project, so messages are read by a person — not routed into a ticket black hole."
        breadcrumb="Contact"
        icon={<Mail className="size-6" />}
      />

      <div className="bg-slate-50/60 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <MessageSquareText
                  className="size-5 text-blue-600"
                  aria-hidden="true"
                />
                <h2 className="text-lg font-semibold tracking-tight text-slate-950">
                  Send a message
                </h2>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                This form opens a pre-filled email in your default mail app.
                DataFix does not have a backend or message database.
              </p>

              <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="text-xs font-semibold text-slate-700"
                    >
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      autoComplete="name"
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      placeholder="Alex Morgan"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="text-xs font-semibold text-slate-700"
                    >
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      aria-invalid={formError ? true : undefined}
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="email"
                      className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      placeholder="you@company.com"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="text-xs font-semibold text-slate-700"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(event) => setTopic(event.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option>Product question</option>
                    <option>Bug report</option>
                    <option>Feature request</option>
                    <option>Privacy question</option>
                    <option>Partnership</option>
                    <option>Something else</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="text-xs font-semibold text-slate-700"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    minLength={10}
                    aria-invalid={formError ? true : undefined}
                    rows={6}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm leading-6 text-slate-900 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="Describe the file type, what you expected and what happened. Do not attach customer data — we can work from a tiny sample."
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-start gap-2 text-[11px] leading-5 text-slate-500">
                    <ShieldCheck
                      className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    Never email real customer data. Use a small anonymised
                    sample if needed.
                  </p>
                  <Button type="submit" className="sm:shrink-0">
                    <Send className="size-4" aria-hidden="true" />
                    Open email draft
                  </Button>
                </div>
              </form>

              {formError ? (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-red-200 bg-red-50/70 p-4 text-sm leading-6 text-red-900"
                >
                  {formError}
                </div>
              ) : null}

              {openedMailClient ? (
                <div
                  role="status"
                  className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm leading-6 text-emerald-900"
                >
                  Your mail app should open with the message prepared. If it did
                  not, email us directly at{' '}
                  <a
                    href={`mailto:${supportEmail}`}
                    className="font-semibold underline underline-offset-2"
                  >
                    {supportEmail}
                  </a>
                  .
                </div>
              ) : null}
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Mail className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-950">
                      Email directly
                    </p>
                    <p className="text-xs text-slate-500">No account needed</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                  <span className="truncate text-sm font-medium text-slate-700">
                    {supportEmail}
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyEmail()}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                  >
                    <Copy className="size-3.5" aria-hidden="true" />
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2">
                  <Clock3
                    className="size-4 text-slate-500"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-semibold text-slate-950">
                    What to include
                  </p>
                </div>
                <ul className="mt-3 space-y-2 text-xs leading-5 text-slate-600">
                  <li>• Which tool you were using</li>
                  <li>• Whether the file was CSV or XLSX</li>
                  <li>• The exact message or visual result you saw</li>
                  <li>• A small anonymised sample if the issue is reproducible</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <Badge tone="blue">Before you write</Badge>
                <p className="mt-3 text-sm font-semibold text-slate-950">
                  The FAQ may answer it faster
                </p>
                <p className="mt-1.5 text-xs leading-5 text-slate-600">
                  File limits, duplicate matching, privacy and export behaviour
                  are covered on the homepage.
                </p>
                <Link
                  to="/#faq"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
                >
                  Read the FAQ
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
