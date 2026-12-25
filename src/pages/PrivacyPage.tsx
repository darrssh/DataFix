import { ShieldCheck } from 'lucide-react'
import { LegalPage } from '../components/layout/LegalPage'
import type { LegalSection } from '../components/layout/LegalPage'
import { usePageMeta } from '../lib/usePageMeta'

const sections: LegalSection[] = [
  {
    title: 'Overview',
    paragraphs: [
      'DataFix helps you clean, validate and convert CSV and Excel files. This policy explains what happens to your files, what information the website itself collects, how advertising works when it is enabled, and the choices you have.',
      'The most important point is simple: your spreadsheet is processed inside your browser. It is not uploaded to DataFix.',
    ],
  },
  {
    title: 'How files are processed',
    paragraphs: [
      'When you choose a file, the browser reads it locally. Parsing and duplicate detection run in a Web Worker on your device using the PapaParse and SheetJS libraries. The resulting preview, cleaning actions and exports are generated in the same browser tab.',
      'The application does not call an API to transmit file contents, row values, column names or generated exports. Closing or refreshing the tab clears the working data from the page session.',
    ],
    bullets: [
      'No file upload endpoint is used.',
      'No original or cleaned spreadsheet is stored on a DataFix server.',
      'No account or cloud file history is created.',
      'Downloads are created locally as browser Blob files.',
      'Analytics and advertising services described below never receive your file contents, column names or row values.',
    ],
  },
  {
    title: 'Information about your files',
    paragraphs: [
      'DataFix does not ask for your name or email to use a tool. We do not intentionally collect the contents of your spreadsheet, the names of your columns, or the exported file, and we do not sell file data because we never receive it.',
    ],
  },
  {
    title: 'Website analytics',
    paragraphs: [
      'To understand which pages and tools are used, DataFix loads Plausible Analytics. Plausible is cookieless: it records aggregate page views and a small set of anonymous events (such as a tool being opened or a file download starting, with the tool name and file format as parameters) without setting tracking cookies or building advertising profiles.',
      'If Google Analytics 4 is configured for a deployment, DataFix sends the same limited events to Google Analytics as well. Google Analytics uses cookies and similar identifiers subject to your consent choices where consent is required. Event parameters never include file contents, file names, column names or row values.',
    ],
  },
  {
    title: 'Hosting and technical data',
    paragraphs: [
      'Like any website, the static files that load the application are delivered by a hosting provider. That provider may process routine request information such as your IP address, browser type and requested URL in standard server logs, subject to its own policies.',
      'DataFix itself does not combine those hosting logs with spreadsheet content or use them to identify you. There are no user accounts.',
    ],
  },
  {
    title: 'Advertising, cookies and similar technologies',
    paragraphs: [
      'DataFix is currently free and may be supported by advertising. Advertising is disabled by default and only loads after Google approves the site and a publisher ID is configured by the site operator. When advertising is enabled, Google AdSense and its advertising partners may set cookies and similar technologies (such as web beacons and device identifiers) on this site to serve, measure and personalise ads.',
      'Those third parties may collect and process information such as your IP address, browser and device information, approximate location derived from your IP address, the page you are viewing, and interactions with ads. Google and its partners process this information under their own privacy policies, including to measure ad performance, prevent fraud and — where you have consented — to show personalised advertising based on your interests and activity on this and other sites.',
      'Depending on your region and choices, you may see personalised ads or non-personalised ads (shown with less precise targeting, for example based only on the current page, your approximate location and your device). You can control ad personalisation at any time in your Google Ads Settings (google.com/settings/ads) or Google My Ad Center (myadcenter.google.com), and learn how Google and its partners use data at policies.google.com/technologies/partner-sites.',
    ],
  },
  {
    title: 'Consent in the EEA, UK and Switzerland',
    paragraphs: [
      'For visitors in the European Economic Area, the United Kingdom and Switzerland, DataFix uses a Google-certified consent management platform (Google Funding Choices, which implements the IAB Transparency and Consent Framework) where required. Personalised advertising cookies are only used after you consent; if you decline or do not interact, you will receive non-personalised ads where advertising is available, or no ads.',
      'You can change or withdraw your consent choices at any time using the privacy choices option shown by the consent dialog, or by contacting us at support@kannada.life. For visitors outside those regions, advertising and analytics technologies operate as described above and under Google\u2019s published policies.',
    ],
  },
  {
    title: 'Your privacy rights',
    paragraphs: [
      'Depending on where you live, you may have rights under the EU or UK GDPR, the Swiss Federal Act on Data Protection, India\u2019s Digital Personal Data Protection Act 2023, or other applicable laws — including the right to know what personal data is held about you, to access or correct it, to request deletion, to object to or restrict certain processing, and to withdraw consent where processing relies on it.',
      'Because DataFix does not receive your spreadsheet contents and does not operate user accounts, there is usually no file-related personal data for us to provide or delete. For requests about analytics or advertising data held by our providers, or any other privacy question, email support@kannada.life and we will respond within the timeframe required by applicable law. You may also lodge a complaint with your local data protection authority.',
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
      'You can block or delete cookies in your browser settings, and manage ad personalisation in your Google Ads Settings.',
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
      'This policy may change as DataFix adds features or advertising/analytics providers. If a future version introduces file storage, accounts or new third-party services, the policy and in-product explanations will be updated before those features are enabled, and the effective date below will change.',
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
    'DataFix privacy policy: your CSV and Excel files are processed locally in your browser and never uploaded. Learn what is and is not collected, how analytics and advertising work, and your privacy rights.',
  )

  return (
    <LegalPage
      eyebrow="Privacy Policy"
      title="Privacy Policy"
      description="A plain-language explanation of how DataFix handles files, browser data, analytics, advertising and contact messages."
      updated="December 25, 2026"
      icon={<ShieldCheck className="size-6" />}
      sections={sections}
    />
  )
}
