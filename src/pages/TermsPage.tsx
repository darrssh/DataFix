import { FileText } from 'lucide-react'
import { LegalPage } from '../components/layout/LegalPage'
import type { LegalSection } from '../components/layout/LegalPage'
import { usePageMeta } from '../lib/usePageMeta'

const sections: LegalSection[] = [
  {
    title: 'Agreement to these terms',
    paragraphs: [
      'By using DataFix, you agree to these Terms of Service. If you do not agree, do not use the application. If you use DataFix on behalf of an organisation, you represent that you have authority to accept these terms for that organisation.',
    ],
  },
  {
    title: 'What DataFix provides',
    paragraphs: [
      'DataFix is a browser-based utility for previewing, cleaning, validating and converting CSV and Excel files. Features include worksheet selection, duplicate-row detection, duplicate removal and CSV/XLSX exports.',
      'Phase 1 is provided as a local-first tool. It does not include accounts, cloud storage, payment processing, team collaboration or an external file-processing API.',
    ],
  },
  {
    title: 'Your responsibilities',
    bullets: [
      'You are responsible for the files you choose to open.',
      'You must have the right to process the data in those files.',
      'You must review previews and exports before importing them into another system.',
      'You are responsible for backing up your original source files.',
      'You must not use DataFix to process data you are not authorised to handle.',
    ],
  },
  {
    title: 'Local processing and data loss',
    paragraphs: [
      'DataFix processes files in your browser and does not upload them to a DataFix server in Phase 1. The application is designed to keep the parsed original available while the tab remains open, but browser crashes, memory limits, refreshing the page or closing the tab can end the session.',
      'Always keep an independent copy of your source file. DataFix is not a backup service and does not guarantee that an in-browser session can be recovered.',
    ],
  },
  {
    title: 'Acceptable use',
    bullets: [
      'Do not attempt to disrupt, reverse engineer or abuse the application or its hosting infrastructure.',
      'Do not use DataFix to violate privacy, intellectual property, export control or other applicable laws.',
      'Do not process malicious files or use the service to distribute malware.',
      'Do not misrepresent cleaned output as verified by DataFix or as a guarantee of import success.',
    ],
  },
  {
    title: 'No professional advice',
    paragraphs: [
      'DataFix provides data preparation tooling, not legal, financial, tax, security or compliance advice. Validation checks are structural and do not certify that a file satisfies the requirements of a particular platform, jurisdiction or business process.',
    ],
  },
  {
    title: 'Intellectual property',
    paragraphs: [
      'The DataFix name, interface, code and original content are owned by DataFix or its licensors and are protected by applicable intellectual property laws. You retain all rights to the files and data you process. These terms do not give DataFix ownership of your spreadsheet content.',
      'You may use the output generated from your own files for your own lawful purposes.',
    ],
  },
  {
    title: 'Third-party platforms',
    paragraphs: [
      'DataFix may help format data for third-party platforms such as Shopify or other import destinations. DataFix is not affiliated with or endorsed by those platforms. Their terms, import rules and data handling practices apply independently.',
    ],
  },
  {
    title: 'Availability and changes',
    paragraphs: [
      'DataFix is provided on an as-available basis. Features may change, be suspended or be removed. We may update these terms as the product develops. Material changes will be reflected by a new effective date on this page.',
    ],
  },
  {
    title: 'Disclaimers',
    paragraphs: [
      'To the maximum extent permitted by law, DataFix is provided “as is” and “as available” without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, accuracy and non-infringement.',
      'DataFix does not warrant that parsing will be error-free, that every edge case in a CSV or XLSX file will be preserved, or that cleaned data will be accepted by a destination platform. Formula recalculation, macros, styles, comments and merged-cell formatting are not guaranteed to survive export.',
    ],
  },
  {
    title: 'Limitation of liability',
    paragraphs: [
      'To the maximum extent permitted by law, DataFix will not be liable for indirect, incidental, special, consequential, exemplary or punitive damages, or for lost profits, lost revenue, lost data, business interruption or import failures arising from use of the application.',
      'Where liability cannot be excluded, it is limited to the greater of the amount you paid to use DataFix in the twelve months before the claim or the minimum amount required by applicable law.',
    ],
  },
  {
    title: 'Contact',
    paragraphs: [
      'Questions about these terms can be sent to support@kannada.life.',
    ],
  },
]

export function TermsPage() {
  usePageMeta(
    'Terms of Service \u2014 DataFix CSV & Excel Tools',
    'DataFix terms of service: the rules and limitations for using the free browser-based CSV and Excel cleaning tools. Please read before importing cleaned data.',
  )

  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      description="The rules that apply when you use DataFix to preview, clean or convert spreadsheet data."
      updated="December 2, 2026"
      icon={<FileText className="size-6" />}
      sections={sections}
    />
  )
}
