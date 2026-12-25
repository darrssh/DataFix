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
          'Phase 1 of the converter handles simple products. Variable products and their variations are reported as skipped - never silently dropped - because Shopify models variations differently (as variants under one product) and a blind mapping can corrupt structured data.',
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
]

export function getBlogPost(slug: string | undefined): BlogPost | undefined {
  if (!slug) return undefined
  return blogPosts.find((post) => post.slug === slug)
}
