import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Download,
  FileSpreadsheet,
  Loader2,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import { FileDropzone } from '../components/spreadsheet/FileDropzone'
import { ToolPageShell } from '../components/tools/ToolPageShell'
import { Alert } from '../components/ui/Alert'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { getTool } from '../data/tools'
import { downloadCsvRows } from '../lib/export'
import { convertWooCommerceToShopify } from '../lib/woocommerce'
import type { SpreadsheetDataset } from '../types/spreadsheet'
import { useSpreadsheetParser } from '../lib/useSpreadsheetParser'
import { usePageMeta } from '../lib/usePageMeta'
import { formatNumber } from '../lib/utils'

const tool = getTool('woocommerce-to-shopify')

const mapping = [
  ['Product name', 'Title'],
  ['SKU', 'Variant SKU'],
  ['Regular + sale price', 'Price + Compare At'],
  ['Stock quantity', 'Inventory Qty'],
  ['Description', 'Body (HTML)'],
  ['First product image', 'Image Src'],
  ['Published status', 'Published + Status'],
  ['Tags', 'Tags'],
]

export function WooCommerceToShopifyPage() {
  const parseFile = useSpreadsheetParser()
  const [dataset, setDataset] = useState<SpreadsheetDataset | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  usePageMeta(
    'WooCommerce to Shopify Converter \u2014 Free Product CSV Migration',
    'Convert WooCommerce product exports to Shopify-ready CSVs free: maps titles, SKUs, prices, stock and images in your browser. No data leaves your device.',
  )

  const conversion = useMemo(
    () => (dataset ? convertWooCommerceToShopify(dataset) : null),
    [dataset],
  )

  const handleFile = async (file: File) => {
    setLoading(true)
    setError(null)
    try {
      const result = await parseFile(file)
      setDataset(result.dataset)
    } catch (parseError) {
      setDataset(null)
      setError(
        parseError instanceof Error
          ? parseError.message
          : 'We could not read that CSV file.',
      )
    } finally {
      setLoading(false)
    }
  }

  const hasFatalMappingError =
    conversion !== null &&
    conversion.products.length === 0 &&
    dataset !== null &&
    !dataset.columns.some(
      (column) =>
        column.sourceLabel.toLowerCase() === 'name' ||
        column.label.toLowerCase() === 'name',
    )

  return (
    <ToolPageShell
      tool={tool}
      aside={
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
            Field mapping
          </p>
          <div className="mt-3 space-y-2">
            {mapping.map(([from, to]) => (
              <div
                key={from}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="text-slate-500">{from}</span>
                <ArrowRight
                  className="size-3 shrink-0 text-slate-300"
                  aria-hidden="true"
                />
                <span className="text-right font-medium text-slate-800">
                  {to}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 border-t border-slate-100 pt-3 text-[11px] leading-5 text-slate-500">
            Simple products are supported in Phase 1. Variable products and
            individual variations require manual mapping.
          </p>
        </div>
      }
    >
      <div className="space-y-5">
        {error ? (
          <Alert tone="error" title="File could not be read">
            {error}
          </Alert>
        ) : null}

        {!dataset && !loading ? (
          <>
            <Alert tone="info" title="Start with a WooCommerce product export">
              In WooCommerce, go to Products → Export and download the CSV.
              DataFix maps the common product fields below. Nothing is uploaded
              and your source file is never modified.
            </Alert>
            <FileDropzone
              formats={['csv']}
              onFile={(file) => void handleFile(file)}
              title="Drop your WooCommerce CSV here"
              description="Use the standard WooCommerce product export. CSV up to 25 MB."
            />
          </>
        ) : null}

        {loading ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-blue-200 bg-blue-50/40 p-8 text-center">
            <Loader2
              className="size-7 animate-spin text-blue-600"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Reading product export…
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Parsing and mapping columns in a background worker
            </p>
          </div>
        ) : null}

        {dataset && conversion ? (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <FileSpreadsheet className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-950">
                      {dataset.fileName}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatNumber(dataset.rows.length)} source rows ·{' '}
                      {formatNumber(dataset.columns.length)} columns
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge tone="violet">WooCommerce</Badge>
                  <Badge tone="green">Shopify output</Badge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Products ready
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-950">
                  {formatNumber(conversion.products.length)}
                </p>
                <p className="text-xs text-slate-500">Shopify product rows</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Source rows
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-950">
                  {formatNumber(conversion.sourceRows)}
                </p>
                <p className="text-xs text-slate-500">rows reviewed</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
                  Skipped
                </p>
                <p className="mt-2 text-2xl font-bold text-amber-900">
                  {formatNumber(
                    conversion.sourceRows - conversion.products.length,
                  )}
                </p>
                <p className="text-xs text-amber-700">
                  rows needing manual attention
                </p>
              </div>
            </div>

            {conversion.warnings.length > 0 ? (
              <Alert
                tone={hasFatalMappingError ? 'error' : 'warning'}
                title={
                  hasFatalMappingError
                    ? 'Required product columns were not found'
                    : 'Review before importing into Shopify'
                }
              >
                <ul className="space-y-1.5">
                  {conversion.warnings.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              </Alert>
            ) : null}

            {conversion.products.length > 0 ? (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-950">
                      Shopify import preview
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      First {Math.min(conversion.products.length, 10)} of{' '}
                      {formatNumber(conversion.products.length)} products
                    </p>
                  </div>
                  <Button
                    onClick={() => {
                      if (conversion.products.length === 0) return
                      downloadCsvRows(
                        'shopify-products.csv',
                        conversion.headers,
                        conversion.rows,
                      )
                    }}
                  >
                    <Download className="size-4" aria-hidden="true" />
                    Download Shopify CSV
                  </Button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        {[
                          'Handle',
                          'Title',
                          'SKU',
                          'Price',
                          'Compare at',
                          'Stock',
                          'Status',
                        ].map((header) => (
                          <th
                            key={header}
                            className="border-b border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {conversion.products.slice(0, 10).map((product) => (
                        <tr
                          key={product.handle}
                          className="border-b border-slate-100 last:border-0"
                        >
                          <td className="px-4 py-3 font-mono text-xs text-slate-500">
                            {product.handle}
                          </td>
                          <td className="max-w-[220px] truncate px-4 py-3 font-medium text-slate-800">
                            {product.title}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {product.sku || '—'}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {product.price || '—'}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {product.compareAtPrice || '—'}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {product.stock || '—'}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              tone={
                                product.status === 'active'
                                  ? 'green'
                                  : 'slate'
                              }
                            >
                              {product.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <Button
                disabled={conversion.products.length === 0}
                onClick={() => {
                  if (conversion.products.length === 0) return
                  downloadCsvRows(
                    'shopify-products.csv',
                    conversion.headers,
                    conversion.rows,
                  )
                }}
              >
                <Download className="size-4" aria-hidden="true" />
                Download Shopify product CSV
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setDataset(null)
                  setError(null)
                }}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Convert another file
              </Button>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-xs leading-5 text-slate-600">
              <ShieldCheck
                className="mt-0.5 size-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              Review the downloaded CSV in Shopify’s import preview before
              publishing. DataFix maps fields but cannot validate your Shopify
              collections, taxes or shipping profiles.
            </div>
          </>
        ) : null}
      </div>
    </ToolPageShell>
  )
}
