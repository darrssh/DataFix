import { ShieldCheck } from 'lucide-react'
import { LegalPage } from '../components/layout/LegalPage'
import type { LegalSection } from '../components/layout/LegalPage'
import { usePageMeta } from '../lib/usePageMeta'

const sections: LegalSection[] = [
  {
    title: 'Overview',
    paragraphs: [
      'DataFix helps you clean, validate and convert CSV and Excel files. This policy explains what happens to your files, what information the application collects and the choices you have.',
      'The most important point is simple: in Phase 1, your spreadsheet is processed inside your browser. It is not uploaded to DataFix.',
    ],
  },
  {
    title: 'How files are processed',
    paragraphs: [
      'When you choose a file, the browser reads it locally. Parsing and duplicate detection run in a Web Worker on your device using the PapaParse and SheetJS libraries. The resulting preview, cleaning actions and exports are generated in the same browser tab.',
      'The application does not call an API to transmit file contents, row values, column names or generated exports. Closing or refreshing the tab clears the working data from the page session.',
    ],
    bullets: [
      'No file upload endpoint is used in Phase 1.',
      'No original or cleaned spreadsheet is stored on a DataFix server.',
      'No account or cloud file history is created.',
      'Downloads are created locally as browser Blob files.',
    ],
  },
  {
    title: 'Information we do not collect',
    paragraphs: [
      'DataFix does not ask for your name or email to use a tool. We do not intentionally collect the contents of your spreadsheet, the names of your columns, or the exported file.',
      'The Phase 1 application does not include advertising scripts, behavioural analytics, session recording, or third-party analytics cookies. It does not sell data because it does not receive your file data to sell.',
    ],
  },
  {
    title: 'Hosting and technical data',
    paragraphs: [
      'Like any website, the static files that load the application are delivered by a hosting provider. That provider may process routine request information such as your IP address, browser type and requested URL in standard server logs, subject to its own policies.',
      'DataFix itself does not combine those hosting logs with spreadsheet content or use them to identify you. There are no user accounts in Phase 1.',
    ],
  },
  {
    title: 'Contact messages',
    paragraphs: [
      'The contact page prepares an email in your default mail application. DataFix does not receive the message until you choose to send that email. The information you include in the email will be handled by your email provider and ours for the purpose of responding.',
      'Please do not send real customer data, credentials or full production exports. Use a small anonymised sample when describing a problem.',
    ],
  },
  {
    title: 'Your control over data',
    bullets: [
      'You choose the file and the moment it is read.',
      'You can review rows and duplicate sets before applying a removal.',
      'You can restore the parsed original while the tab remains open.',
      'You can close the tab at any time to discard the in-memory session.',
      'You control whether and where you save the downloaded export.',
    ],
  },
  {
    title: 'Security',
    paragraphs: [
      'Local processing reduces the exposure created by uploading files to a server, but it does not make every file safe. Malicious or malformed files can still affect browser software. Keep your browser and operating system updated, and avoid opening files from untrusted sources.',
      'DataFix uses client-side validation and parsing safeguards, but no software can guarantee absolute security. Always review an exported file before importing it into a production system.',
    ],
  },
  {
    title: 'Children',
    paragraphs: [
      'DataFix is a business utility and is not directed to children. We do not knowingly collect personal information from children.',
    ],
  },
  {
    title: 'Changes to this policy',
    paragraphs: [
      'This policy may change as DataFix adds features. If a future version introduces file storage, accounts or new third-party services, the policy and in-product explanations will be updated before those features are enabled.',
    ],
  },
  {
    title: 'Contact',
    paragraphs: [
      'For privacy questions, email support@kannada.life. Include only the information needed to answer your question, and never include a production spreadsheet with personal or customer data.',
    ],
  },
]

export function PrivacyPage() {
  usePageMeta(
    'Privacy Policy \u2014 Your Files Never Leave Your Browser',
    'DataFix privacy policy: your CSV and Excel files are processed locally in your browser and never uploaded. Learn what is and is not collected, and why.',
  )

  return (
    <LegalPage
      eyebrow="Privacy Policy"
      title="Privacy Policy"
      description="A plain-language explanation of how DataFix handles files, browser data and contact messages in Phase 1."
      updated="December 2, 2026"
      icon={<ShieldCheck className="size-6" />}
      sections={sections}
    />
  )
}
