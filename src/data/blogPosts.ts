export interface BlogPostSection {
  heading: string
  paragraphs: string[]
}

export interface BlogPost {
  slug: string
  title: string
  excerpt: string
  description: string
  date: string
  toolHref: string
  toolLabel: string
  sections: BlogPostSection[]
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'remove-duplicates-csv',
    title: 'How to Remove Duplicate Rows from CSV Without Losing Data',
    excerpt:
      'A step-by-step guide to using the DataFix Remove Duplicates tool, with review checks and a checklist for common pitfalls before you delete anything.',
    description:
      'Learn how to remove duplicate rows from a CSV file safely: preview every duplicate set, keep the first occurrence, and download a clean file with no data loss.',
    date: '2026-02-15',
    toolHref: '/remove-duplicates',
    toolLabel: 'Remove Duplicates tool',
    sections: [
      {
        heading: 'Why duplicate rows sneak into CSV files',
        paragraphs: [
          'Duplicates usually arrive quietly: a CRM sync runs twice, a form allows double submissions, two spreadsheets are merged by hand, or an import is retried after a timeout. By the time the file reaches a mailing list, a store import or a database load, repeated rows inflate counts and can send the same email twice.',
          'DataFix treats a row as a duplicate only when every column matches exactly, including spacing and capitalisation. That strict rule is deliberate: it means the tool never deletes two rows that merely look similar.',
        ],
      },
      {
        heading: 'Step-by-step: remove duplicates in your browser',
        paragraphs: [
          'Open the Remove Duplicates tool and drop in your .csv or .xlsx file. DataFix parses it locally in a Web Worker and shows a paginated preview with row numbers.',
          'Review the duplicate summary first: how many duplicate sets exist, which rows are involved, and how many rows will remain. Open any set to compare the actual values side by side.',
          'Confirm the removal only when the preview is right. The first occurrence of every set is kept, the original parsed file stays available for restore during the session, and you download the cleaned CSV or XLSX when you are done. Nothing is uploaded to a server at any point.',
        ],
      },
      {
        heading: 'Checklist before you delete anything',
        paragraphs: [
          'Keep an untouched copy of the original file until you have verified the cleaned one imports correctly. Test with a small import first if the target system allows it.',
          'Remember the exact-match rule: rows that differ by a trailing space, different capitalisation or an extra column are not duplicates, so clean obvious formatting first if you expected more matches.',
          'If the file is a customer or mailing list, spot-check a few kept rows against your source system before sending.',
        ],
      },
    ],
  },
  {
    slug: 'compare-csv-files',
    title: 'Comparing Two CSV Files Locally - A Privacy-First Approach',
    excerpt:
      'Why running a CSV diff inside the browser matters for GDPR and client data, and how the DataFix Compare CSV Files tool shows added, removed and unchanged rows.',
    description:
      'Compare two CSV files side by side without uploading them: see which rows were added, removed or left unchanged, and download the differences. 100% private.',
    date: '2026-01-28',
    toolHref: '/compare-csv-files',
    toolLabel: 'Compare CSV Files tool',
    sections: [
      {
        heading: 'Why compare CSVs locally?',
        paragraphs: [
          'CSV diffs often contain exactly the data you least want to upload: customer lists, order exports, pricing sheets. Sending those files to an unknown server creates a needless GDPR and confidentiality risk.',
          'DataFix compares files entirely inside your browser tab. Both files are parsed locally, the comparison runs on your device, and the difference report is generated as a download. No copy of either file ever leaves your machine.',
        ],
      },
      {
        heading: 'How DataFix compares two CSV files',
        paragraphs: [
          'Load the first file, then the second. DataFix normalises both into the same structure and classifies every row as added (only in the second file), removed (only in the first) or unchanged.',
          'You can review the differences in the preview before downloading them as a CSV report - handy for handing to a client or attaching to a change ticket.',
        ],
      },
      {
        heading: 'Getting a trustworthy diff',
        paragraphs: [
          'Use exports with the same headers and column order from the same system; mismatched headers make almost every row look different.',
          'Export both files at the same granularity (one row per record in both), and keep delimiters and encodings consistent. DataFix detects comma, semicolon and tab delimiters and handles UTF-8 and UTF-16 files with a BOM.',
          'Start with a small sample if a diff looks implausibly large - a near-total mismatch usually means the two exports came from different report definitions.',
        ],
      },
    ],
  },
  {
    slug: 'woocommerce-shopify',
    title: 'Converting WooCommerce Product Exports to Shopify CSV',
    excerpt:
      'Mapping fields, handling simple vs. variable products, and the rows that still need manual attention when migrating a WooCommerce catalogue to Shopify.',
    description:
      'Migrate WooCommerce products to Shopify with a clean CSV: field mapping for names, SKUs, prices, stock and images, plus a checklist for variable products.',
    date: '2026-03-02',
    toolHref: '/woocommerce-to-shopify',
    toolLabel: 'WooCommerce to Shopify tool',
    sections: [
      {
        heading: 'What has to map across',
        paragraphs: [
          'A WooCommerce export and a Shopify product import agree on the basics - product title, SKU, price, stock quantity and image URLs - but the column names and conventions differ. The converter maps those core fields into the expected Shopify columns so the import succeeds without manual column surgery.',
          'Check the generated preview before downloading: it shows exactly which of your columns were mapped and which product rows were included or skipped.',
        ],
      },
      {
        heading: 'Simple products first, variations second',
        paragraphs: [
          'The converter handles simple products. Variable products and their variations are reported as skipped - never silently dropped - because Shopify models variations differently (as variants under one product) and a blind mapping can corrupt structured data.',
          'Convert your simple products first and import them, then handle each variable product deliberately: group its variations in Shopify and map options such as size or colour by hand using the original export as reference.',
        ],
      },
      {
        heading: 'Before you import: a short checklist',
        paragraphs: [
          'Back up the WooCommerce export and keep it until the Shopify catalogue is verified.',
          'Import into a draft or test product first and confirm prices, SKUs and images render correctly.',
          'Reconcile counts: products in the export versus products after import, including the skipped variable rows you still owe a home.',
        ],
      },
    ],
  },
  {
    slug: 'excel-to-csv-guide',
    title: 'How to Convert Excel to CSV Without Losing Data',
    excerpt:
      'Convert an Excel worksheet to CSV safely: keep leading zeros, long numbers and special characters intact, and avoid the silent formatting changes spreadsheet apps make on import.',
    description:
      'Convert Excel to CSV without losing data: choose a worksheet, preview displayed values, preserve leading zeros and special characters, and download a clean UTF-8 CSV locally.',
    date: '2026-12-18',
    toolHref: '/excel-to-csv',
    toolLabel: 'Excel to CSV tool',
    sections: [
      {
        heading: 'Why Excel-to-CSV conversions lose data',
        paragraphs: [
          'Most Excel-to-CSV damage happens after the file is saved, not during the save. When a CSV is reopened in Excel, leading zeros are stripped from codes like 00123, long numbers become rounded scientific notation, dates are reinterpreted, and text starting with formulas or symbols can change meaning.',
          'A second trap is sheets: Save As CSV only ever writes the active worksheet. Converting the wrong visible sheet is a common silent error in multi-sheet workbooks.',
        ],
      },
      {
        heading: 'Convert safely with DataFix',
        paragraphs: [
          'Open the Excel to CSV tool and drop in your .xlsx file. Choose the exact worksheet in the selector, then preview every row and column before downloading.',
          'DataFix exports the displayed cell values exactly as parsed, and writes UTF-8 with a BOM so accented characters and symbols survive in other tools. Your workbook is processed locally in a Web Worker - nothing is uploaded.',
          'Optionally remove exact duplicate rows during the same pass, then download the CSV.',
        ],
      },
      {
        heading: 'Protect your data after downloading',
        paragraphs: [
          'Verify the CSV in a plain text editor, not a spreadsheet app, to confirm leading zeros and long numbers are intact.',
          'If the destination is a database or import tool, keep codes and IDs as text in the CSV and avoid opening the file in Excel before importing - that is where reformatting usually happens.',
          'Keep the original .xlsx untouched until the CSV has been imported and checked, so you can always re-export from the source.',
        ],
      },
    ],
  },
  {
    slug: 'validate-csv-before-shopify-import',
    title: 'How to Validate a CSV File Before Importing into Shopify',
    excerpt:
      'Catch the CSV errors that make Shopify imports fail - bad headers, duplicate SKUs, blank and ragged rows - and fix them before you upload anything.',
    description:
      'Validate a CSV before importing into Shopify: check headers, duplicate SKUs, blank rows and ragged rows with a local report, then clean duplicates before upload.',
    date: '2026-12-22',
    toolHref: '/csv-validator',
    toolLabel: 'CSV Validator tool',
    sections: [
      {
        heading: 'The CSV errors that break Shopify imports',
        paragraphs: [
          'Shopify product imports fail most often on structural problems, not content: missing or renamed header columns, duplicated SKUs within one file, blank rows sneaking in from spreadsheet edits, and ragged rows where a stray comma splits one field into two columns.',
          'Each one costs a failed upload cycle - and a partially imported catalogue if you only notice afterwards.',
        ],
      },
      {
        heading: 'Validate first, import second',
        paragraphs: [
          'Open the CSV Validator and load the file. It reports blank or duplicated headers, blank rows, stray whitespace, ragged rows with missing or extra cells, and duplicate records - all locally in your browser.',
          'Fix what the report flags: use the CSV Cleaner to remove duplicate rows and blank lines, re-check the cleaned file with the validator, and only then import into Shopify.',
        ],
      },
      {
        heading: 'Pre-import checklist',
        paragraphs: [
          'Keep one untouched copy of the original export until the import is verified.',
          'Import a handful of rows into a draft product first and confirm prices, SKUs and images look right.',
          'Reconcile counts afterwards: rows in the CSV versus products created in Shopify.',
        ],
      },
    ],
  },
  {
    slug: 'fix-csv-import-errors',
    title: 'CSV Import Errors: Fix Headers, Blank Rows and Duplicates Before You Import',
    excerpt:
      'Most failed CSV imports are structural, not mysterious: blank or duplicated headers, ragged rows, stray whitespace and duplicate records. A validator-first workflow catches all of them before the destination system rejects the file.',
    description:
      'Fix common CSV import errors before importing: blank or duplicated headers, ragged rows, stray whitespace and duplicate rows, using a local validator and cleaner workflow that works for Shopify, CRMs and mailing lists.',
    date: '2026-12-25',
    toolHref: '/csv-validator',
    toolLabel: 'CSV Validator tool',
    sections: [
      {
        heading: 'The five errors behind most failed imports',
        paragraphs: [
          'Blank or duplicated header names make it impossible for the destination to map columns reliably, so imports fail outright or silently drop a column. Ragged rows — rows with fewer or more cells than the header, usually from an unquoted comma — shift every value after the stray delimiter into the wrong column.',
          'Blank rows and stray whitespace look harmless in a spreadsheet but create empty records and mismatched values in the destination. Duplicate records inflate counts, and in a mailing list they mean the same person gets emailed twice.',
        ],
      },
      {
        heading: 'A validator-first workflow',
        paragraphs: [
          'Open the CSV Validator and load the file. It reports blank or duplicated headers, blank rows, whitespace problems, ragged rows and duplicate records in one report — locally in your browser, so customer and order data never leaves your device.',
          'Fix what it flags: remove blank rows and trim whitespace with the CSV Cleaner quick actions, review and remove duplicate rows there, then run the validator again on the cleaned file. Only import once the second report is clean.',
        ],
      },
      {
        heading: 'Before you import anywhere',
        paragraphs: [
          'Keep an untouched copy of the original export until the import is verified in the destination system. Test with a small batch first when the platform allows it — a handful of rows is enough to confirm headers mapped correctly.',
          'Reconcile counts afterwards: rows in the cleaned file versus records created, including any rows you deliberately removed. If the numbers do not match, the validator report and the original file are your audit trail.',
          'For store migrations the same checks apply with store-specific stakes: duplicate SKUs and ragged product rows are the errors that break Shopify product imports, so validate before you upload there too.',
        ],
      },
    ],
  },
  {
    slug: 'remove-duplicates-excel',
    title: 'Remove Duplicate Rows in Excel Without Formulas',
    excerpt:
      'Remove duplicate rows from an Excel worksheet without UNIQUE formulas or macros: pick the right sheet, preview every duplicate set, keep the first occurrence, and download a clean workbook — with the original preserved.',
    description:
      'Remove duplicate rows in Excel without formulas: choose the correct worksheet, review exact-match duplicate sets before deleting anything, keep the first occurrence, and download a cleaned XLSX or CSV locally in your browser.',
    date: '2026-12-27',
    toolHref: '/excel-cleaner',
    toolLabel: 'Excel Cleaner tool',
    sections: [
      {
        heading: 'Why formula-free duplicate removal is hard in Excel',
        paragraphs: [
          'The usual formula approaches have real limits. The UNIQUE dynamic-array function only exists in newer Excel versions and Microsoft 365, and it spills results into a new range rather than cleaning your table in place. Helper-column COUNTIF tricks work, but they clutter the sheet, break when rows are sorted, and still leave you to filter and delete by hand.',
          'Excel’s built-in Remove Duplicates command (Data tab) is faster, but it acts immediately on the selected range: there is no per-set preview of which rows will vanish, no undo discipline, and it is easy to run it on the wrong sheet of a multi-sheet workbook. For customer, order or product data, that blind spot is exactly where mistakes happen.',
        ],
      },
      {
        heading: 'Step-by-step: clean one worksheet, review first',
        paragraphs: [
          'Open the Excel Cleaner and drop in your .xlsx file. If the workbook has several sheets, choose the worksheet you actually mean in the sheet selector — this is the step most often skipped when a workbook contains a Lookup or hidden helper sheet next to the real data.',
          'Preview the rows and counts first. DataFix flags exact duplicate rows — every column matching, including spacing and capitalisation — and shows each duplicate set with its row numbers so you can compare values side by side before anything is removed.',
          'Confirm the removal only when the preview is right. The first occurrence of each set is kept, the parsed original stays available to restore during the session, and you download the result as a cleaned XLSX or CSV. Parsing runs in a local Web Worker, so the workbook never leaves your browser.',
        ],
      },
      {
        heading: 'Exact matches, formulas and other gotchas',
        paragraphs: [
          'Remember the exact-match rule: rows that differ by a trailing space, different capitalisation or one different cell are not duplicates and will be kept. If you expected more matches, use the Quick clean trim-whitespace action first, then re-check the duplicate sets.',
          'DataFix exports displayed cell values, not live formulas: formula recalculation, macros, comments and workbook styling are not carried into the export. If your sheet depends on formulas, verify the exported values (or paste-values in Excel first) before relying on the file downstream.',
          'Keep an untouched copy of the original workbook until the cleaned file has been imported or checked in its destination system, and reconcile row counts afterwards — rows in the sheet before cleaning, duplicate rows removed, and rows in the export should add up.',
        ],
      },
    ],
  },
]

export function getBlogPost(slug: string | undefined): BlogPost | undefined {
  if (!slug) return undefined
  return blogPosts.find((post) => post.slug === slug)
}
