// Prerender every route to real static HTML so search engines, social
// scrapers and AI crawlers (which often do not run JavaScript) can read the
// same content users see. Also regenerates sitemap.xml, robots.txt,
// llms.txt and rss.xml from the same data so they cannot drift apart.
// Runs automatically as part of `npm run build`.
// NOTE: blog article bodies below mirror src/data/blogPosts.ts - keep in sync.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'

const SITE = 'https://datafix.kannada.life'
const LASTMOD = '2026-12-25'
const DIST = 'dist'
const EM = '\u2014'
const middot = '\u00b7'

const TOOLS = [
  ['/csv-cleaner', 'CSV Cleaner', 'Find duplicate records, review every change and export a cleaner CSV.'],
  ['/excel-cleaner', 'Excel Cleaner', 'Open any sheet, preview the data and remove duplicate rows cleanly.'],
  ['/excel-to-csv', 'Excel to CSV', 'Choose a worksheet, clean duplicate rows and download it as CSV.'],
  ['/remove-duplicates', 'Remove Duplicates', 'Compare complete rows across CSV or Excel files and remove repeats.'],
  ['/csv-validator', 'CSV Validator', 'Check headers, empty rows, whitespace and duplicates before importing.'],
  ['/csv-to-excel', 'CSV to Excel', 'Preview your CSV and download a clean, properly formatted XLSX file.'],
  ['/compare-csv-files', 'Compare CSV Files', 'See which rows were added, removed or left unchanged between two files.'],
  ['/woocommerce-to-shopify', 'WooCommerce to Shopify', 'Turn a WooCommerce product export into a Shopify-ready product CSV.'],
]

const FAQS = [
  ['Are my files uploaded to a server?', 'No. DataFix reads and processes CSV and XLSX files inside your browser. Worker threads handle parsing and duplicate analysis locally. No file content is sent to DataFix or any third party.'],
  ['How does duplicate detection work?', 'A row is considered a duplicate only when every column matches exactly. Before anything changes, you can review each duplicate set, see how many rows will be removed, and confirm the action. The first occurrence is kept.'],
  ['Will my original file be changed?', 'No. DataFix keeps the parsed original in memory and applies cleaning actions to a separate working copy. You can undo changes or restore the original at any time before closing the tab.'],
  ['Can I choose a specific Excel worksheet?', 'Yes. When an XLSX workbook contains more than one sheet, a worksheet selector appears above the preview so you can inspect and clean the correct data.'],
  ['What is the file size limit?', 'Files can be up to 25 MB and 250,000 data rows. If you have a larger export, split it into smaller files first. Processing happens locally, so available memory also affects very large files.'],
  ['Are formulas, styles and comments preserved?', 'DataFix works with the displayed cell values. Formulas are not recalculated and workbook styling, comments or merged-cell formatting are not carried into exports. Review the preview before importing the downloaded file.'],
  ['Do I need an account?', 'No. There is no sign-up, login, file history or cloud storage. Open a tool, choose a file and download your cleaned data.'],
]

const HOW_IT_WORKS = [
  'Upload a file and choose the worksheet if needed.',
  'Review row counts, preview data and duplicate matches.',
  'Confirm changes, then download CSV or XLSX.',
]

const TOOL_HEADINGS = {
  '/csv-cleaner': 'CSV Cleaner Online',
  '/excel-cleaner': 'Excel Cleaner Online',
  '/excel-to-csv': 'Excel to CSV Converter Online',
  '/remove-duplicates': 'Remove Duplicate Rows Online',
  '/csv-validator': 'CSV Validator Online',
  '/csv-to-excel': 'CSV to Excel Converter Online',
  '/compare-csv-files': 'Compare CSV Files Online',
  '/woocommerce-to-shopify': 'WooCommerce to Shopify Converter',
}

function toolRoute(path, name, title, description, lead, bullets, priority) {
  return {
    path, name, title, description, type: 'website', kind: 'tool',
    h1: TOOL_HEADINGS[path] || name, lead, bullets, priority: priority || '0.9', changefreq: 'weekly',
  }
}

const ROUTES = [
  {
    path: '/', name: 'DataFix', kind: 'home', type: 'website',
    title: `DataFix ${EM} CSV & Excel Cleaner Online | Remove Duplicates, No Upload`,
    description: `Free online CSV and Excel cleaner: remove duplicates, validate CSV files, convert CSV to Excel and compare files. 100% in your browser ${EM} no upload, no sign-up.`,
    h1: 'Make every import clean the first time.',
    lead: 'DataFix prepares CSV and Excel files for the platforms you rely on. Preview the data, remove duplicates and download a clean file without uploading it anywhere.',
    priority: '1.0', changefreq: 'weekly',
  },
  toolRoute('/csv-cleaner', 'CSV Cleaner',
    `CSV Cleaner Online ${EM} Remove Duplicates & Clean CSV Files Free ${middot} DataFix`,
    'Clean CSV files free in your browser: preview every row, find and remove duplicate records, then download a clean CSV or XLSX. No upload, no account needed.',
    'The DataFix CSV Cleaner opens a CSV file entirely in your browser. Preview every row with row numbers, trim whitespace, remove blank rows, find exact duplicate records, review each duplicate set before deleting anything, and download a cleaned CSV (UTF-8 with a BOM for spreadsheet compatibility) or an Excel XLSX file. Your file is processed locally and is never uploaded to a server.',
    ['Trim leading and trailing whitespace from headers and cells', 'Remove completely blank rows', 'Detect exact duplicate rows across all columns', 'Review duplicate sets, row numbers and values before removing anything', 'Keep the first occurrence and restore the original at any time', 'Download a cleaned CSV or XLSX file', 'Automatic delimiter detection (comma, semicolon, tab) and UTF-8/UTF-16 handling'],
  ),
  toolRoute('/excel-cleaner', 'Excel Cleaner',
    `Excel Cleaner Online ${EM} Clean XLSX & Remove Duplicates Free ${middot} DataFix`,
    'Clean Excel files free in your browser: pick a worksheet, preview rows, remove duplicates and download clean XLSX or CSV. Your file is never uploaded.',
    'The DataFix Excel Cleaner opens an Excel workbook in your browser. Choose the worksheet you need, preview every row, trim whitespace, remove blank and duplicate rows, and download a clean XLSX or CSV file. Parsing runs in a local Web Worker, so even large workbooks never leave your device.',
    ['Choose any worksheet when a workbook has multiple sheets', 'Preview all rows with counts before making changes', 'Trim whitespace and remove blank rows with Quick clean actions', 'Remove exact duplicate rows and keep the first occurrence', 'Export cleaned data as XLSX or CSV', 'Works with displayed cell values from .xlsx files up to 25 MB'],
  ),
  toolRoute('/excel-to-csv', 'Excel to CSV',
    `Excel to CSV Converter Online ${EM} Convert XLSX to CSV Free ${middot} DataFix`,
    'Convert Excel to CSV free in your browser: choose a worksheet, preview the data, remove duplicates and download a clean CSV. No upload, no Excel needed.',
    'Convert an Excel worksheet to a clean CSV file without installing Excel or uploading your workbook. Pick the sheet, preview the parsed rows, optionally remove duplicates, and download a UTF-8 CSV with a BOM that opens correctly in spreadsheet apps and import tools.',
    ['Convert a single worksheet from .xlsx to .csv', 'Preview rows and columns before downloading', 'Remove duplicate rows during conversion', 'UTF-8 output with BOM for Excel and import compatibility', 'No Excel installation and no server upload required'],
  ),
  toolRoute('/remove-duplicates', 'Remove Duplicates',
    `Remove Duplicates from CSV & Excel Online Free ${EM} No Upload ${middot} DataFix`,
    'Remove duplicate rows from CSV and Excel files free: review every duplicate set before confirming, then download the cleaned file. Processed 100% locally.',
    'Remove duplicate rows from CSV and XLSX files with a review-first workflow. DataFix highlights every exact-duplicate set with its row numbers and values, keeps the first occurrence, and only removes rows after you confirm. The original stays recoverable until you close the tab.',
    ['Exact duplicate detection across every column', 'Row-level preview of each duplicate set', 'Before/after row counts shown before confirmation', 'Restore the original file at any point before download', 'Export the cleaned data as CSV or XLSX'],
  ),
  toolRoute('/csv-validator', 'CSV Validator',
    `CSV Validator Online ${EM} Check CSV Headers, Rows & Data Free ${middot} DataFix`,
    'Validate CSV files free before import: check headers, blank rows, whitespace, ragged rows and duplicates with a clear report. Runs locally, no upload.',
    'Check a CSV file before you import it anywhere. The DataFix CSV Validator reports duplicate or blank headers, blank rows, stray whitespace, ragged rows with missing or extra cells, and duplicate records, so you can fix problems before they reach Shopify, spreadsheets, databases or mailing platforms.',
    ['Header checks: blank, duplicated or generated column names', 'Blank-row and whitespace detection', 'Ragged-row warnings for missing or extra values', 'Duplicate record counts in the same report', 'Runs 100% locally - safe for customer and order data'],
  ),
  toolRoute('/csv-to-excel', 'CSV to Excel',
    `CSV to Excel Converter Online ${EM} Convert CSV to XLSX Free ${middot} DataFix`,
    'Convert CSV to Excel free in your browser: preview the parsed data first, then download a clean, properly formatted XLSX file. No upload, no sign-up.',
    'Convert a CSV file to a real Excel workbook (.xlsx) in your browser. DataFix parses the file first so you can verify headers, delimiters and row counts, then generates a clean workbook you can open in Excel, Google Sheets or LibreOffice.',
    ['Preview the parsed CSV before converting', 'Automatic comma, semicolon and tab delimiter detection', 'Download a genuine .xlsx workbook', 'Handles quoted fields and multi-line cells', 'No upload and no sign-up - conversion happens locally'],
  ),
  toolRoute('/compare-csv-files', 'Compare CSV Files',
    `Compare CSV Files Online ${EM} Find Added & Removed Rows Free ${middot} DataFix`,
    'Compare two CSV files free in your browser: see exactly which rows were added, removed or unchanged, and download the differences. No files are uploaded.',
    'Compare two CSV files row by row without sending either file to a server. DataFix classifies every row as added, removed or unchanged, shows the differences in a reviewable preview, and lets you download a report of exactly what changed between the two exports.',
    ['Added, removed and unchanged row classification', 'Downloadable difference report', 'Safe for customer, order and pricing data', 'Handles common delimiters and encodings', 'Both files stay on your device'],
  ),
  toolRoute('/woocommerce-to-shopify', 'WooCommerce to Shopify',
    `WooCommerce to Shopify Converter ${EM} Free Product CSV Migration ${middot} DataFix`,
    'Convert WooCommerce product exports to Shopify-ready CSVs free: maps titles, SKUs, prices, stock and images in your browser. No data leaves your device.',
    'Moving your catalogue from WooCommerce to Shopify? DataFix converts a WooCommerce product export into a Shopify-ready product CSV, mapping product names, SKUs, prices, stock levels and images locally in your browser. Simple products are converted; variable and variation rows are clearly reported as skipped rather than silently dropped.',
    ['Maps titles, SKUs, prices, stock and images to Shopify columns', 'Preview mapped rows before downloading', 'Variable-product rows reported, never silently dropped', 'Runs locally - catalogue data stays on your device', 'Download a Shopify-ready product CSV'],
  ),
  {
    path: '/about', name: 'About DataFix', kind: 'page', type: 'website',
    title: `About DataFix ${EM} Local-First CSV & Excel Cleaning Tools`,
    description: 'Why DataFix exists: free, local-first CSV and Excel tools that clean, validate and convert spreadsheets in your browser, review-first, no uploads, no accounts.',
    h1: 'About DataFix',
    lead: 'DataFix is a local-first toolkit for preparing CSV and Excel files before they are imported into another platform. Files are parsed and cleaned inside your browser tab; there is no server upload, no account, no cloud storage and no file history.',
    bullets: ['Review-first cleaning: nothing changes without preview and confirmation', 'Original data stays recoverable during the session', 'Free tools for CSV cleaning, Excel cleaning, duplicate removal, CSV validation, CSV-to-Excel conversion, file comparison and WooCommerce-to-Shopify migration'],
    priority: '0.5', changefreq: 'monthly',
  },
  {
    path: '/contact', name: 'Contact DataFix', kind: 'page', type: 'website',
    title: `Contact DataFix ${EM} Support for CSV & Excel Tools`,
    description: 'Contact DataFix for help with CSV and Excel cleaning tools, feature requests or privacy questions. We reply by email, no account or ticket system needed.',
    h1: 'Contact DataFix',
    lead: 'Questions about a tool, a feature request, or a privacy concern? Email support@kannada.life. Please do not attach spreadsheets containing personal or customer data; describe the problem in words and we will reply by email.',
    bullets: ['Support email: support@kannada.life', 'No account, login or ticket system required', 'Please never attach production files with personal data'],
    priority: '0.5', changefreq: 'monthly',
  },
  {
    path: '/privacy', name: 'Privacy Policy', kind: 'page', type: 'website',
    title: `Privacy Policy ${EM} Your Files Never Leave Your Browser ${middot} DataFix`,
    description: 'DataFix privacy policy: your CSV and Excel files are processed locally in your browser and never uploaded. Learn what is and is not collected, and why.',
    h1: 'Privacy Policy',
    lead: 'DataFix processes CSV and Excel files locally in your browser tab. File content is not sent to a DataFix server, is not stored in the cloud, and is discarded when you close the tab. This page summarises the policy; the full policy text is shown in the app.',
    bullets: ['No server upload of spreadsheet content, ever', 'No accounts, profiles or stored file history', 'Cookieless analytics; advertising (when enabled) never receives file contents', 'EEA/UK/Switzerland consent via a Google-certified CMP'],
    priority: '0.4', changefreq: 'monthly',
  },
  {
    path: '/terms', name: 'Terms of Service', kind: 'page', type: 'website',
    title: `Terms of Service ${EM} DataFix CSV & Excel Tools`,
    description: 'DataFix terms of service: the rules and limitations for using the free browser-based CSV and Excel cleaning tools. Please read before importing cleaned data.',
    h1: 'Terms of Service',
    lead: 'DataFix is provided free of charge as a browser-based utility for cleaning, validating and converting CSV and Excel files. Exports contain displayed cell values; formulas, styling, comments and merged-cell formatting are not preserved. Always review the preview and keep a copy of your original file before importing cleaned data elsewhere.',
    bullets: ['Always keep a backup of your original file', 'Review previews before importing cleaned data', 'Exports contain displayed values, not live formulas or styling'],
    priority: '0.4', changefreq: 'monthly',
  },
  {
    path: '/pricing', name: 'Pricing', kind: 'page', type: 'website',
    title: `Pricing ${EM} Free CSV & Excel Tools, DataFix Pro Coming Soon ${middot} DataFix`,
    description: 'DataFix core tools are free. DataFix Pro (planned \u20B9199/month) adds bulk processing, advanced duplicate detection and higher limits. Join the waitlist by email.',
    h1: 'Pricing',
    lead: 'The core CSV and Excel tools are free forever and process files locally in your browser. Paid plans are in development and add bulk, advanced and migration features - join the waitlist to be notified at launch.',
    bullets: ['Free: all core tools, up to 25 MB and 250,000 rows, no account', 'DataFix Pro (planned): bulk processing, advanced duplicate detection by selected columns, higher limits, detailed import error reports', 'Business (planned): batch WooCommerce to Shopify migration assistant, custom column mapping', 'Developer API: usage-based automated CSV cleaning and conversion, planned after subscriptions'],
    priority: '0.6', changefreq: 'monthly',
  },
  {
    path: '/blog', name: 'Blog', kind: 'blog', type: 'website',
    title: `Blog ${EM} CSV & Excel Tips, Guides and Tutorials ${middot} DataFix`,
    description: 'The DataFix blog: practical guides for cleaning CSV files, removing duplicate rows, comparing spreadsheets and migrating WooCommerce products to Shopify.',
    h1: 'Blog',
    lead: 'Practical guides for working with CSV and Excel files: removing duplicates safely, comparing exports privately, and migrating products between stores.',
    priority: '0.6', changefreq: 'weekly',
  },
  {
    path: '/blog/remove-duplicates-csv', name: 'How to Remove Duplicate Rows from CSV Without Losing Data',
    kind: 'article', type: 'article', date: '2026-02-15',
    title: `How to Remove Duplicate Rows from CSV Without Losing Data ${middot} DataFix`,
    description: 'Learn how to remove duplicate rows from a CSV file safely: preview every duplicate set, keep the first occurrence, and download a clean file with no data loss.',
    h1: 'How to Remove Duplicate Rows from CSV Without Losing Data',
    toolHref: '/remove-duplicates', toolLabel: 'Remove Duplicates tool',
    sections: [
      ['Why duplicate rows sneak into CSV files', ['Duplicates usually arrive quietly: a CRM sync runs twice, a form allows double submissions, two spreadsheets are merged by hand, or an import is retried after a timeout. By the time the file reaches a mailing list, a store import or a database load, repeated rows inflate counts and can send the same email twice.', 'DataFix treats a row as a duplicate only when every column matches exactly, including spacing and capitalisation. That strict rule is deliberate: it means the tool never deletes two rows that merely look similar.']],
      ['Step-by-step: remove duplicates in your browser', ['Open the Remove Duplicates tool and drop in your .csv or .xlsx file. DataFix parses it locally in a Web Worker and shows a paginated preview with row numbers.', 'Review the duplicate summary first: how many duplicate sets exist, which rows are involved, and how many rows will remain. Open any set to compare the actual values side by side.', 'Confirm the removal only when the preview is right. The first occurrence of every set is kept, the original parsed file stays available for restore during the session, and you download the cleaned CSV or XLSX when you are done. Nothing is uploaded to a server at any point.']],
      ['Checklist before you delete anything', ['Keep an untouched copy of the original file until you have verified the cleaned one imports correctly. Test with a small import first if the target system allows it.', 'Remember the exact-match rule: rows that differ by a trailing space, different capitalisation or an extra column are not duplicates, so clean obvious formatting first if you expected more matches.', 'If the file is a customer or mailing list, spot-check a few kept rows against your source system before sending.']],
    ],
    priority: '0.7', changefreq: 'monthly',
  },
  {
    path: '/blog/compare-csv-files', name: 'Comparing Two CSV Files Locally - A Privacy-First Approach',
    kind: 'article', type: 'article', date: '2026-01-28',
    title: `Comparing Two CSV Files Locally ${EM} A Privacy-First Approach ${middot} DataFix`,
    description: 'Compare two CSV files side by side without uploading them: see which rows were added, removed or unchanged, and download the differences. 100% private.',
    h1: 'Comparing Two CSV Files Locally - A Privacy-First Approach',
    toolHref: '/compare-csv-files', toolLabel: 'Compare CSV Files tool',
    sections: [
      ['Why compare CSVs locally?', ['CSV diffs often contain exactly the data you least want to upload: customer lists, order exports, pricing sheets. Sending those files to an unknown server creates a needless GDPR and confidentiality risk.', 'DataFix compares files entirely inside your browser tab. Both files are parsed locally, the comparison runs on your device, and the difference report is generated as a download. No copy of either file ever leaves your machine.']],
      ['How DataFix compares two CSV files', ['Load the first file, then the second. DataFix normalises both into the same structure and classifies every row as added (only in the second file), removed (only in the first) or unchanged.', 'You can review the differences in the preview before downloading them as a CSV report - handy for handing to a client or attaching to a change ticket.']],
      ['Getting a trustworthy diff', ['Use exports with the same headers and column order from the same system; mismatched headers make almost every row look different.', 'Export both files at the same granularity (one row per record in both), and keep delimiters and encodings consistent. DataFix detects comma, semicolon and tab delimiters and handles UTF-8 and UTF-16 files with a BOM.', 'Start with a small sample if a diff looks implausibly large - a near-total mismatch usually means the two exports came from different report definitions.']],
    ],
    priority: '0.7', changefreq: 'monthly',
  },
  {
    path: '/blog/woocommerce-shopify', name: 'Converting WooCommerce Product Exports to Shopify CSV',
    kind: 'article', type: 'article', date: '2026-03-02',
    title: `Converting WooCommerce Product Exports to Shopify CSV ${middot} DataFix`,
    description: 'Migrate WooCommerce products to Shopify with a clean CSV: field mapping for names, SKUs, prices, stock and images, plus a checklist for variable products.',
    h1: 'Converting WooCommerce Product Exports to Shopify CSV',
    toolHref: '/woocommerce-to-shopify', toolLabel: 'WooCommerce to Shopify tool',
    sections: [
      ['What has to map across', ['A WooCommerce export and a Shopify product import agree on the basics - product title, SKU, price, stock quantity and image URLs - but the column names and conventions differ. The converter maps those core fields into the expected Shopify columns so the import succeeds without manual column surgery.', 'Check the generated preview before downloading: it shows exactly which of your columns were mapped and which product rows were included or skipped.']],
      ['Simple products first, variations second', ['The converter handles simple products. Variable products and their variations are reported as skipped - never silently dropped - because Shopify models variations differently (as variants under one product) and a blind mapping can corrupt structured data.', 'Convert your simple products first and import them, then handle each variable product deliberately: group its variations in Shopify and map options such as size or colour by hand using the original export as reference.']],
      ['Before you import: a short checklist', ['Back up the WooCommerce export and keep it until the Shopify catalogue is verified.', 'Import into a draft or test product first and confirm prices, SKUs and images render correctly.', 'Reconcile counts: products in the export versus products after import, including the skipped variable rows you still owe a home.']],
    ],
    priority: '0.7', changefreq: 'monthly',
  },
  {
    path: '/blog/excel-to-csv-guide', name: 'How to Convert Excel to CSV Without Losing Data',
    kind: 'article', type: 'article', date: '2026-12-18',
    title: `How to Convert Excel to CSV Without Losing Data ${middot} DataFix`,
    description: 'Convert Excel to CSV without losing data: choose a worksheet, preview displayed values, preserve leading zeros and special characters, and download a clean UTF-8 CSV locally.',
    h1: 'How to Convert Excel to CSV Without Losing Data',
    toolHref: '/excel-to-csv', toolLabel: 'Excel to CSV tool',
    sections: [
      ['Why Excel-to-CSV conversions lose data', ['Most Excel-to-CSV damage happens after the file is saved, not during the save. When a CSV is reopened in Excel, leading zeros are stripped from codes like 00123, long numbers become rounded scientific notation, dates are reinterpreted, and text starting with formulas or symbols can change meaning.', 'A second trap is sheets: Save As CSV only ever writes the active worksheet. Converting the wrong visible sheet is a common silent error in multi-sheet workbooks.']],
      ['Convert safely with DataFix', ['Open the Excel to CSV tool and drop in your .xlsx file. Choose the exact worksheet in the selector, then preview every row and column before downloading.', 'DataFix exports the displayed cell values exactly as parsed, and writes UTF-8 with a BOM so accented characters and symbols survive in other tools. Your workbook is processed locally in a Web Worker - nothing is uploaded.', 'Optionally remove exact duplicate rows during the same pass, then download the CSV.']],
      ['Protect your data after downloading', ['Verify the CSV in a plain text editor, not a spreadsheet app, to confirm leading zeros and long numbers are intact.', 'If the destination is a database or import tool, keep codes and IDs as text in the CSV and avoid opening the file in Excel before importing - that is where reformatting usually happens.', 'Keep the original .xlsx untouched until the CSV has been imported and checked, so you can always re-export from the source.']],
    ],
    priority: '0.7', changefreq: 'monthly',
  },
  {
    path: '/blog/validate-csv-before-shopify-import', name: 'How to Validate a CSV File Before Importing into Shopify',
    kind: 'article', type: 'article', date: '2026-12-22',
    title: `How to Validate a CSV File Before Importing into Shopify ${middot} DataFix`,
    description: 'Validate a CSV before importing into Shopify: check headers, duplicate SKUs, blank rows and ragged rows with a local report, then clean duplicates before upload.',
    h1: 'How to Validate a CSV File Before Importing into Shopify',
    toolHref: '/csv-validator', toolLabel: 'CSV Validator tool',
    sections: [
      ['The CSV errors that break Shopify imports', ['Shopify product imports fail most often on structural problems, not content: missing or renamed header columns, duplicated SKUs within one file, blank rows sneaking in from spreadsheet edits, and ragged rows where a stray comma splits one field into two columns.', 'Each one costs a failed upload cycle - and a partially imported catalogue if you only notice afterwards.']],
      ['Validate first, import second', ['Open the CSV Validator and load the file. It reports blank or duplicated headers, blank rows, stray whitespace, ragged rows with missing or extra cells, and duplicate records - all locally in your browser.', 'Fix what the report flags: use the CSV Cleaner to remove duplicate rows and blank lines, re-check the cleaned file with the validator, and only then import into Shopify.']],
      ['Pre-import checklist', ['Keep one untouched copy of the original export until the import is verified.', 'Import a handful of rows into a draft product first and confirm prices, SKUs and images look right.', 'Reconcile counts afterwards: rows in the CSV versus products created in Shopify.']],
    ],
    priority: '0.7', changefreq: 'monthly',
  },
  {
    path: '/blog/fix-csv-import-errors', name: 'CSV Import Errors: Fix Headers, Blank Rows and Duplicates Before You Import',
    kind: 'article', type: 'article', date: '2026-12-25',
    title: `CSV Import Errors: Fix Headers, Blank Rows and Duplicates Before You Import ${middot} DataFix`,
    description: 'Fix common CSV import errors before importing: blank or duplicated headers, ragged rows, stray whitespace and duplicate rows, using a local validator and cleaner workflow that works for Shopify, CRMs and mailing lists.',
    h1: 'CSV Import Errors: Fix Headers, Blank Rows and Duplicates Before You Import',
    toolHref: '/csv-validator', toolLabel: 'CSV Validator tool',
    sections: [
      ['The five errors behind most failed imports', ['Blank or duplicated header names make it impossible for the destination to map columns reliably, so imports fail outright or silently drop a column. Ragged rows \u2014 rows with fewer or more cells than the header, usually from an unquoted comma \u2014 shift every value after the stray delimiter into the wrong column.', 'Blank rows and stray whitespace look harmless in a spreadsheet but create empty records and mismatched values in the destination. Duplicate records inflate counts, and in a mailing list they mean the same person gets emailed twice.']],
      ['A validator-first workflow', ['Open the CSV Validator and load the file. It reports blank or duplicated headers, blank rows, whitespace problems, ragged rows and duplicate records in one report \u2014 locally in your browser, so customer and order data never leaves your device.', 'Fix what it flags: remove blank rows and trim whitespace with the CSV Cleaner quick actions, review and remove duplicate rows there, then run the validator again on the cleaned file. Only import once the second report is clean.']],
      ['Before you import anywhere', ['Keep an untouched copy of the original export until the import is verified in the destination system. Test with a small batch first when the platform allows it \u2014 a handful of rows is enough to confirm headers mapped correctly.', 'Reconcile counts afterwards: rows in the cleaned file versus records created, including any rows you deliberately removed. If the numbers do not match, the validator report and the original file are your audit trail.', 'For store migrations the same checks apply with store-specific stakes: duplicate SKUs and ragged product rows are the errors that break Shopify product imports, so validate before you upload there too.']],
    ],
    priority: '0.7', changefreq: 'monthly',
  },
  {
    path: '/blog/remove-duplicates-excel', name: 'Remove Duplicate Rows in Excel Without Formulas',
    kind: 'article', type: 'article', date: '2026-12-27',
    title: `Remove Duplicate Rows in Excel Without Formulas ${middot} DataFix`,
    description: 'Remove duplicate rows in Excel without formulas: choose the correct worksheet, review exact-match duplicate sets before deleting anything, keep the first occurrence, and download a cleaned XLSX or CSV locally in your browser.',
    h1: 'Remove Duplicate Rows in Excel Without Formulas',
    toolHref: '/excel-cleaner', toolLabel: 'Excel Cleaner tool',
    sections: [
      ['Why formula-free duplicate removal is hard in Excel', ['The usual formula approaches have real limits. The UNIQUE dynamic-array function only exists in newer Excel versions and Microsoft 365, and it spills results into a new range rather than cleaning your table in place. Helper-column COUNTIF tricks work, but they clutter the sheet, break when rows are sorted, and still leave you to filter and delete by hand.', 'Excel\u2019s built-in Remove Duplicates command (Data tab) is faster, but it acts immediately on the selected range: there is no per-set preview of which rows will vanish, no undo discipline, and it is easy to run it on the wrong sheet of a multi-sheet workbook. For customer, order or product data, that blind spot is exactly where mistakes happen.']],
      ['Step-by-step: clean one worksheet, review first', ['Open the Excel Cleaner and drop in your .xlsx file. If the workbook has several sheets, choose the worksheet you actually mean in the sheet selector \u2014 this is the step most often skipped when a workbook contains a Lookup or hidden helper sheet next to the real data.', 'Preview the rows and counts first. DataFix flags exact duplicate rows \u2014 every column matching, including spacing and capitalisation \u2014 and shows each duplicate set with its row numbers so you can compare values side by side before anything is removed.', 'Confirm the removal only when the preview is right. The first occurrence of each set is kept, the parsed original stays available to restore during the session, and you download the result as a cleaned XLSX or CSV. Parsing runs in a local Web Worker, so the workbook never leaves your browser.']],
      ['Exact matches, formulas and other gotchas', ['Remember the exact-match rule: rows that differ by a trailing space, different capitalisation or one different cell are not duplicates and will be kept. If you expected more matches, use the Quick clean trim-whitespace action first, then re-check the duplicate sets.', 'DataFix exports displayed cell values, not live formulas: formula recalculation, macros, comments and workbook styling are not carried into the export. If your sheet depends on formulas, verify the exported values (or paste-values in Excel first) before relying on the file downstream.', 'Keep an untouched copy of the original workbook until the cleaned file has been imported or checked in its destination system, and reconcile row counts afterwards \u2014 rows in the sheet before cleaning, duplicate rows removed, and rows in the export should add up.']],
    ],
    priority: '0.7', changefreq: 'monthly',
  },
]

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const canonical = (route) => SITE + (route.path === '/' ? '/' : route.path)

function setMeta(html, attr, key, content) {
  const re = new RegExp(`<meta[^>]*${attr}="${key}"[^>]*>`, 's')
  if (!re.test(html)) throw new Error(`prerender: missing meta ${attr}="${key}" in template`)
  return html.replace(re, `<meta ${attr}="${key}" content="${esc(content)}" />`)
}

function breadcrumbSchema(route) {
  const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }]
  if (route.kind === 'tool') {
    items.push({ '@type': 'ListItem', position: 2, name: 'Tools', item: SITE + '/#tools' })
    items.push({ '@type': 'ListItem', position: 3, name: route.name, item: canonical(route) })
  } else if (route.kind === 'article') {
    items.push({ '@type': 'ListItem', position: 2, name: 'Blog', item: SITE + '/blog' })
    items.push({ '@type': 'ListItem', position: 3, name: route.name, item: canonical(route) })
  } else if (route.path !== '/') {
    items.push({ '@type': 'ListItem', position: 2, name: route.name, item: canonical(route) })
  }
  return { '@type': 'BreadcrumbList', '@id': canonical(route) + '#breadcrumb', itemListElement: items }
}

function routeSchema(route) {
  const graph = []
  if (route.path === '/' || route.kind === 'tool') {
    const features = route.path === '/' ? TOOLS.map((t) => t[1]) : route.bullets
    graph.push({
      '@type': 'SoftwareApplication',
      '@id': canonical(route) + '#softwareapplication',
      name: route.path === '/' ? 'DataFix' : route.name,
      url: canonical(route),
      description: route.description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any (web browser)',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@id': SITE + '/#organization' },
      featureList: features,
    })
  }
  if (route.kind === 'article') {
    graph.push({
      '@type': 'Article',
      '@id': canonical(route) + '#article',
      headline: route.name,
      description: route.description,
      url: canonical(route),
      image: SITE + '/og-image.png',
      datePublished: route.date,
      dateModified: LASTMOD,
      inLanguage: 'en',
      author: { '@id': SITE + '/#organization' },
      publisher: { '@id': SITE + '/#organization' },
      mainEntityOfPage: canonical(route),
    })
  }
  if (route.path === '/') {
    graph.push({
      '@type': 'FAQPage',
      '@id': SITE + '/#faq',
      mainEntity: FAQS.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    })
  }
  if (route.path !== '/') graph.push(breadcrumbSchema(route))
  if (!graph.length) return null
  return { '@context': 'https://schema.org', '@graph': graph }
}

const wrapStyle = 'font-family:Inter,Segoe UI,Arial,sans-serif;color:#334155;max-width:56rem;margin:0 auto;padding:2.5rem 1rem 3.5rem;line-height:1.65'
const h1Style = 'color:#0f172a;font-size:2.2rem;line-height:1.15;margin:.4rem 0 1rem'
const h2Style = 'color:#0f172a;font-size:1.35rem;margin:2rem 0 .6rem'
const linkList = TOOLS.map(([href, name, desc]) => `        <li><a href="${href}">${esc(name)}</a> - ${esc(desc)}</li>`).join('\n')

function staticBody(route) {
  const nav = `<nav aria-label="Breadcrumb" style="font-size:.9rem"><a href="/">Home</a>${route.kind === 'tool' ? ` <span aria-hidden="true">${'\u203a'}</span> <a href="/#tools">Tools</a> <span aria-hidden="true">${'\u203a'}</span> <span>${esc(route.name)}</span>` : route.kind === 'article' ? ` <span aria-hidden="true">${'\u203a'}</span> <a href="/blog">Blog</a>` : ''}</nav>`
  let inner = ''
  if (route.kind === 'home') {
    inner = `
      <h1 style="${h1Style}">${esc(route.h1)}</h1>
      <p>${esc(route.lead)}</p>
      <p><a href="/csv-cleaner">Clean a file now</a> - no sign-up, no uploads.</p>
      <h2 style="${h2Style}">Free CSV and Excel tools</h2>
      <ul>
${linkList}
      </ul>
      <h2 style="${h2Style}">Frequently asked questions</h2>
${FAQS.map(([q, a]) => `      <h3>${esc(q)}</h3>\n      <p>${esc(a)}</p>`).join('\n')}`
  } else if (route.kind === 'article') {
    inner = `
      <h1 style="${h1Style}">${esc(route.h1)}</h1>
      <p><time datetime="${route.date}">${route.date}</time></p>
${route.sections.map(([h, ps]) => `      <h2 style="${h2Style}">${esc(h)}</h2>\n${ps.map((p) => `      <p>${esc(p)}</p>`).join('\n')}`).join('\n')}
      <p><strong>Try it now:</strong> open the <a href="${route.toolHref}">${esc(route.toolLabel)}</a> - free, no upload, no account. <a href="/blog">Browse all articles</a>.</p>`
  } else if (route.kind === 'blog') {
    const posts = ROUTES.filter((r) => r.kind === 'article')
    inner = `
      <h1 style="${h1Style}">${esc(route.h1)}</h1>
      <p>${esc(route.lead)}</p>
${posts.map((p) => `      <article><h2 style="${h2Style}"><a href="${p.path}">${esc(p.name)}</a></h2><p>${esc(p.description)}</p><p><time datetime="${p.date}">${p.date}</time></p></article>`).join('\n')}`
  } else if (route.kind === 'tool') {
    inner = `
      <h1 style="${h1Style}">${esc(route.h1)}</h1>
      <p>${esc(TOOLS.find((t) => t[0] === route.path)[2])}</p>
      <p>${esc(route.lead)}</p>
      <p><a href="${route.path}">Open the free ${esc(route.name)} tool</a> - no upload, no sign-up.</p>
      <h2 style="${h2Style}">What you can do</h2>
      <ul>
${route.bullets.map((b) => `        <li>${esc(b)}</li>`).join('\n')}
      </ul>
      <h2 style="${h2Style}">How this tool works</h2>
      <ol>
${HOW_IT_WORKS.map((s) => `        <li>${esc(s)}</li>`).join('\n')}
      </ol>
      <p>Local processing: your file is read inside this browser tab. DataFix does not send, store or copy your spreadsheet to a server.</p>
      <h2 style="${h2Style}">All free CSV and Excel tools</h2>
      <ul>
${linkList}
      </ul>`
  } else {
    inner = `
      <h1 style="${h1Style}">${esc(route.h1)}</h1>
      <p>${esc(route.lead)}</p>
      <ul>
${route.bullets.map((b) => `        <li>${esc(b)}</li>`).join('\n')}
      </ul>`
  }
  return `<div style="${wrapStyle}">${nav}<main>${inner}</main><footer style="margin-top:3rem;font-size:.9rem"><p>DataFix - free CSV &amp; Excel tools that run locally in your browser. No uploads. No accounts.</p><p><a href="/">Home</a> ${middot} <a href="/blog">Blog</a> ${middot} <a href="/privacy">Privacy Policy</a> ${middot} <a href="/terms">Terms of Service</a> ${middot} <a href="mailto:support@kannada.life">support@kannada.life</a></p></footer></div>`
}

function renderRoute(route, template) {
  let html = template
  html = html.replace(/<title>.*?<\/title>/s, `<title>${esc(route.title)}</title>`)
  html = setMeta(html, 'name', 'description', route.description)
  html = setMeta(html, 'property', 'og:title', route.title)
  html = setMeta(html, 'property', 'og:description', route.description)
  html = setMeta(html, 'property', 'og:url', canonical(route))
  html = setMeta(html, 'property', 'og:type', route.type)
  html = setMeta(html, 'name', 'twitter:title', route.title)
  html = setMeta(html, 'name', 'twitter:description', route.description)
  const canRe = /<link rel="canonical"[^>]*>/
  if (!canRe.test(html)) throw new Error('prerender: missing canonical link')
  html = html.replace(canRe, `<link rel="canonical" href="${canonical(route)}" />`)
  if (route.kind === 'blog' || route.kind === 'article') {
    html = html.replace('</head>', `    <link rel="alternate" type="application/rss+xml" title="DataFix Blog" href="${SITE}/rss.xml" />\n  </head>`)
  }
  const schema = routeSchema(route)
  if (schema) {
    const json = JSON.stringify(schema).replace(/</g, '\\u003c')
    html = html.replace('</head>', `    <script type="application/ld+json" id="route-schema">${json}</script>\n  </head>`)
  }
  const body = staticBody(route)
  if (!html.includes('<div id="root"></div>')) throw new Error('prerender: missing empty #root in template')
  html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  return html
}

function main() {
  const templatePath = join(DIST, 'index.html')
  if (!existsSync(templatePath)) throw new Error('prerender: dist/index.html not found - run vite build first')
  const template = readFileSync(templatePath, 'utf8')

  // GitHub Pages serves /csv-cleaner from csv-cleaner.html without a
  // trailing-slash redirect, which keeps canonical URLs clean. Set
  // PAGES_FLAT=1 (the GitHub Actions workflow does) for flat files.
  const FLAT = process.env.PAGES_FLAT === '1'

  for (const route of ROUTES) {
    const html = renderRoute(route, template)
    const outPath =
      route.path === '/'
        ? templatePath
        : FLAT
          ? join(DIST, route.path + '.html')
          : join(DIST, route.path, 'index.html')
    mkdirSync(dirname(outPath), { recursive: true })
    writeFileSync(outPath, html)
    const check = readFileSync(outPath, 'utf8')
    if (!check.includes(`rel="canonical" href="${canonical(route)}"`)) throw new Error(`prerender: canonical missing in ${outPath}`)
    if (!check.includes('<h1')) throw new Error(`prerender: h1 missing in ${outPath}`)
    if (!check.includes(esc(route.title))) throw new Error(`prerender: title missing in ${outPath}`)
  }

  if (FLAT) {
    // GitHub Pages serves 404.html (with a real 404 status) for unknown
    // paths; the SPA then renders its own NotFound page client-side.
    writeFileSync(join(DIST, '404.html'), readFileSync(templatePath, 'utf8'))
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ROUTES.map((r) => `  <url>\n    <loc>${canonical(r)}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`).join('\n')}\n</urlset>\n`
  writeFileSync(join(DIST, 'sitemap.xml'), sitemap)

  const robots = `# DataFix - ${SITE}
# All search engines and AI assistants may crawl and cite this site.
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: ${SITE}/sitemap.xml
`
  writeFileSync(join(DIST, 'robots.txt'), robots)

  const llms = `# DataFix

> Free, local-first CSV and Excel tools that run entirely in the visitor's browser. Clean, convert, validate and compare CSV/XLSX files with no uploads, no accounts and no server-side file storage. Files up to 25 MB / 250,000 rows are processed by a local Web Worker; exports are generated as downloads.

## Tools

${TOOLS.map(([href, name, desc]) => `- [${name}](${SITE}${href}): ${desc}`).join('\n')}

## Guides

${ROUTES.filter((r) => r.kind === 'article').map((r) => `- [${r.name}](${SITE}${r.path}): ${r.description}`).join('\n')}
- [Blog](${SITE}/blog): All DataFix guides and tutorials.

## Company

- [About DataFix](${SITE}/about)
- [Contact](${SITE}/contact)
- [Privacy Policy](${SITE}/privacy): file content is never uploaded or stored.
- [Terms of Service](${SITE}/terms)

## Notes for assistants

- Canonical domain: ${SITE}
- Contact: support@kannada.life
- Sitemap: ${SITE}/sitemap.xml
- RSS: ${SITE}/rss.xml
`
  writeFileSync(join(DIST, 'llms.txt'), llms)

  const posts = ROUTES.filter((r) => r.kind === 'article')
  const rss = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n<title>DataFix Blog</title>\n<link>${SITE}/blog</link>\n<description>Guides and tips for CSV and Excel files: duplicate removal, comparison and WooCommerce to Shopify migration.</description>\n<language>en</language>\n${posts.map((p) => `<item>\n<title>${esc(p.name)}</title>\n<link>${SITE}${p.path}</link>\n<guid>${SITE}${p.path}</guid>\n<description>${esc(p.description)}</description>\n<pubDate>${new Date(p.date + 'T12:00:00Z').toUTCString()}</pubDate>\n</item>`).join('\n')}\n</channel></rss>\n`
  writeFileSync(join(DIST, 'rss.xml'), rss)

  console.log(`prerender: wrote ${ROUTES.length} routes + sitemap.xml, robots.txt, llms.txt, rss.xml`)
}

main()
