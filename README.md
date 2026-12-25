# DataFix

**Clean. Convert. Validate. Import.**

DataFix is a local-first utility site for preparing CSV and Excel files before they are imported into another platform. Users can upload a file, inspect the parsed data, review duplicate rows and download a cleaned CSV or XLSX file — without sending the file to a server.

This repository contains the Phase 1 project foundation: a complete responsive marketing site, a working spreadsheet preview workflow, duplicate detection/removal and local CSV/XLSX exports.

## Phase 1 features

- Responsive homepage with tool navigation, upload area, tool sections, workflow, privacy explanation and FAQ.
- Dedicated pages for every planned tool: CSV Cleaner, Excel Cleaner, Remove Duplicates, CSV Validator, CSV to Excel, Compare CSV Files and WooCommerce to Shopify.
- CSV upload and parsing with PapaParse.
- XLSX upload and sheet selection with SheetJS.
- File-type, extension, signature, size and empty-file validation.
- Web Worker processing for parsing and duplicate analysis.
- Paginated spreadsheet preview with column names, row numbers and counts.
- Exact duplicate-row detection across all columns.
- Duplicate review with row-level preview.
- Confirmation dialog before removing data.
- Working-copy model: the parsed original remains available for restore.
- Cleaned CSV download (UTF-8 with BOM for spreadsheet compatibility).
- Cleaned XLSX download with a generated worksheet.
- CSV structural validation report (headers, blank rows, whitespace, duplicates, ragged data).
- Two-file CSV comparison with downloadable differences.
- Basic WooCommerce simple-product → Shopify product CSV mapping.
- Responsive layouts and accessible controls.
- Sample files and automated processing tests.

## Tech stack

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- React Router
- PapaParse
- SheetJS (`xlsx` 0.20.3 from the official SheetJS CDN tarball)
- Lucide React icons
- Vitest

## Getting started

### Requirements

- Node.js 20 or newer
- npm 10 or newer

### Install

```bash
npm install
```

### Run the development server

```bash
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

### Production build

```bash
npm run build
npm run preview
```

### Run tests

```bash
npm test
```

The test suite creates CSV and XLSX data in memory and verifies parsing, duplicate detection, duplicate removal, validation, comparison, exports, file validation and Shopify mapping. Current result: **27 tests passing**.

### Generate fresh sample files

```bash
npm run samples
```

This writes sample files to `samples/`:

| File | Purpose |
| --- | --- |
| `samples/customers.csv` | CSV with three repeated customer rows |
| `samples/orders.xlsx` | Workbook with two sheets and repeated order rows |
| `samples/orders-before.csv` | First CSV for the comparison tool |
| `samples/orders-after.csv` | Second CSV for the comparison tool |
| `samples/woocommerce-products.csv` | Simple + variable WooCommerce product rows |

Use `samples/orders.xlsx` to test worksheet selection: the `Orders` sheet contains duplicates and the `Lookup` sheet does not.

## Project structure

```text
src/
  components/
    layout/                   Header, footer, page shells, scroll management
    spreadsheet/              Upload, preview, stats, duplicate and validation UI
    tools/                    Tool cards and tool page shell
    ui/                       Buttons, cards, badges, alerts, modal, logo
  context/
    PendingFileContext.tsx    Passes a homepage upload into the selected tool
  data/
    tools.ts                  Tool catalogue and category metadata
  lib/
    export.ts                 CSV/XLSX downloads and export naming
    files.ts                  File validation and browser downloads
    spreadsheet.ts            Parsing, duplicate analysis, validation, comparison
    useSpreadsheetParser.ts   Shared Web Worker client
    usePageMeta.ts            Page title/description helper
    woocommerce.ts            WooCommerce → Shopify mapping
    worker-types.ts           Worker message contracts
  pages/                      One component per route
  types/
    spreadsheet.ts            Shared spreadsheet data model
  workers/
    spreadsheet.worker.ts     Local CSV/XLSX parsing and duplicate analysis
tests/                        Vitest processing tests
samples/                      Generated sample files
scripts/
  generate-samples.mjs        Reproducible sample generator
```

## How processing works

1. The browser reads the selected file locally.
2. CSV text is parsed with PapaParse or the XLSX binary is parsed with SheetJS inside a Web Worker.
3. The worker returns a normalized dataset with unique column labels, row IDs, parse warnings and duplicate analysis.
4. The UI stores two references:
   - the parsed **original**
   - a **working copy** used for previews and exports
5. Cleaning actions create a new working dataset instead of mutating the original.
6. Exports are generated as browser `Blob` objects and downloaded directly.

No file content is sent to a DataFix server in Phase 1.

### Duplicate rules

A row is a duplicate only when every column matches exactly, including whitespace and capitalisation. Removal keeps the first occurrence of each duplicate set. The UI shows each set's row numbers, a value preview and the before/after row counts before confirmation.

### Parsing and export limitations

- Supported input formats are `.csv` and `.xlsx`.
- Maximum input size is 25 MB.
- Maximum data rows is 250,000.
- The first row is treated as the header row.
- Duplicate or blank header names are given unique, generated labels. The original labels are retained in metadata and preview warnings.
- Extra values beyond the header row are preserved with generated column names; missing cells are padded visibly as empty values.
- Formula recalculation, macros, comments, merged-cell styling and workbook formatting are not preserved. DataFix exports displayed cell values.
- CSV encoding handling supports UTF-8 and UTF-16 (LE/BE) with a byte-order mark. Windows, Unix and mixed line endings are normalized, and comma, semicolon and tab delimiters are detected automatically. Other legacy encodings may not decode correctly.
- The WooCommerce converter supports simple products in Phase 1. Variable/variation rows are explicitly reported as skipped and are never silently dropped.

## Routes

| Route | Page |
| --- | --- |
| `/` | Homepage |
| `/csv-cleaner` | CSV Cleaner |
| `/excel-cleaner` | Excel Cleaner |
| `/excel-to-csv` | Excel to CSV Converter |
| `/remove-duplicates` | Remove Duplicates |
| `/csv-validator` | CSV Validator |
| `/csv-to-excel` | CSV to Excel |
| `/compare-csv-files` | Compare CSV Files |
| `/woocommerce-to-shopify` | WooCommerce to Shopify |
| `/about` | About |
| `/contact` | Contact |
| `/privacy` | Privacy Policy |
| `/terms` | Terms of Service |
| `/pricing` | Pricing (free tools + Pro/Business waitlist) |
| `/blog` | Blog index |
| `/blog/:slug` | Blog guides (6 tutorials) |

Production domain: `https://datafix.kannada.life`. `npm run build` ends with a prerender step (`scripts/prerender.mjs`) that writes a real HTML file with its own title, meta description, canonical, Open Graph tags and structured data for every route (plus `sitemap.xml`, `robots.txt`, `llms.txt` and `rss.xml`), so search engines and AI crawlers that do not run JavaScript can read every page. Hosts must serve those files for their pretty URLs and fall back to `index.html` for unknown routes - `public/_redirects` (explicit per-route rules plus a catch-all) covers Cloudflare Pages and Netlify. GitHub Pages is also supported via `.github/workflows/deploy.yml`, which builds with `PAGES_FLAT=1` (flat per-route `.html` files plus a `404.html` fallback) and publishes `public/CNAME` (`datafix.kannada.life`); a custom domain is required there, since project-site subpaths would break root-relative asset paths. See `docs/SEO.md` for the full deployment, search-engine submission and directory-listing playbook.

## Privacy

Files are processed in the browser tab. The app has no authentication, backend API, database, payment integration or AI service. See `/privacy` for the full policy (including analytics and advertising disclosures). The contact form uses a `mailto:` link rather than a server endpoint.

## Advertising configuration (dormant until approved)

Google AdSense components (`AdSenseScript`, `AdUnit`, `ResponsiveAd`,
`AdvertisementPlaceholder` in `src/components/ads/`) are wired into the
homepage, tool pages and blog articles but render nothing until a real
`VITE_ADSENSE_CLIENT` is set at build time. A Google-certified CMP
script (`VITE_GOOGLE_CMP_SCRIPT_URL`, Funding Choices) loads before
AdSense when configured. Full setup sequence, placement rules and the
manual account steps: **`docs/ADSENSE.md`**. Never hardcode a publisher
ID or an ads.txt seller line.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite in development mode |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run Vitest once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run lint` | Run Oxlint |
| `npm run samples` | Regenerate sample CSV/XLSX files |

## Phase 1 scope

Implemented now: project foundation, all page routes, local upload/preview, sheet selection, duplicate detection/removal, validation, CSV comparison, simple product migration mapping and exports.

Deliberately not included: authentication, a backend, database, cloud file storage, payments, team accounts and AI-assisted cleaning.
