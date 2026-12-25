import { useCallback, useMemo, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileDiff,
  FileText,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react'
import { FileDropzone } from '../components/spreadsheet/FileDropzone'
import { PreviewTable } from '../components/spreadsheet/PreviewTable'
import { ToolPageShell } from '../components/tools/ToolPageShell'
import { Alert } from '../components/ui/Alert'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { getTool } from '../data/tools'
import { downloadCsvRows } from '../lib/export'
import { compareDatasets } from '../lib/spreadsheet'
import type { SpreadsheetDataset } from '../types/spreadsheet'
import { useSpreadsheetParser } from '../lib/useSpreadsheetParser'
import { usePageMeta } from '../lib/usePageMeta'
import { cn, formatNumber } from '../lib/utils'

const tool = getTool('compare-csv-files')

interface CompareSideState {
  file: File | null
  dataset: SpreadsheetDataset | null
  loading: boolean
  error: string | null
}

function useCompareSide() {
  const parseFile = useSpreadsheetParser()
  const [state, setState] = useState<CompareSideState>({
    file: null,
    dataset: null,
    loading: false,
    error: null,
  })

  const load = useCallback(
    async (file: File) => {
      setState({
        file,
        dataset: null,
        loading: true,
        error: null,
      })
      try {
        const result = await parseFile(file)
        setState({
          file,
          dataset: result.dataset,
          loading: false,
          error: null,
        })
      } catch (error) {
        setState({
          file: null,
          dataset: null,
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : 'We could not read that CSV.',
        })
      }
    },
    [parseFile],
  )

  const clear = useCallback(() => {
    setState({
      file: null,
      dataset: null,
      loading: false,
      error: null,
    })
  }, [])

  return { ...state, load, clear }
}

function CompareSlot({
  label,
  side,
  onFile,
}: {
  label: string
  side: ReturnType<typeof useCompareSide>
  onFile: (file: File) => void
}) {
  if (side.loading) {
    return (
      <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/40 p-6 text-center">
        <Loader2 className="size-6 animate-spin text-blue-600" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-slate-900">
          Reading {side.file?.name ?? 'file'}…
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Parsing in a background worker
        </p>
      </div>
    )
  }

  if (side.dataset) {
    return (
      <div className="flex min-h-[250px] flex-col rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FileText className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-950">
                {side.dataset.fileName}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {formatNumber(side.dataset.rows.length)} rows ·{' '}
                {formatNumber(side.dataset.columns.length)} columns
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={side.clear}
            className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            aria-label={`Remove ${label}`}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {side.dataset.columns.slice(0, 6).map((column) => (
            <Badge key={column.id} tone="slate">
              {column.label}
            </Badge>
          ))}
          {side.dataset.columns.length > 6 ? (
            <Badge tone="slate">
              +{side.dataset.columns.length - 6} more
            </Badge>
          ) : null}
        </div>
        <p className="mt-auto pt-4 text-xs leading-5 text-slate-500">
          Loaded locally. Replace the file at any time.
        </p>
      </div>
    )
  }

  return (
    <div>
      {side.error ? (
        <Alert tone="error" className="mb-3">
          {side.error}
        </Alert>
      ) : null}
      <FileDropzone
        formats={['csv']}
        compact
        onFile={onFile}
        title={`Drop the ${label} CSV`}
        description="Compare all columns. Files stay in your browser."
        showPrivacy={false}
      />
    </div>
  )
}

export function CompareCsvPage() {
  const first = useCompareSide()
  const second = useCompareSide()
  const [sideSelection, setSideSelection] = useState<{
    key: string
    side: 'first' | 'second'
  } | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)

  usePageMeta(
    'Compare CSV Files Online \u2014 Find Added & Removed Rows Free',
    'Compare two CSV files free in your browser: see exactly which rows were added, removed or unchanged, and download the differences. No files are uploaded.',
  )

  const result = useMemo(() => {
    if (!first.dataset || !second.dataset) return null
    return compareDatasets(first.dataset, second.dataset)
  }, [first.dataset, second.dataset])

  const resultKey = `${first.dataset?.id ?? 'none'}:${
    second.dataset?.id ?? 'none'
  }`
  const defaultSide: 'first' | 'second' =
    result &&
    result.onlyInFirst.length === 0 &&
    result.onlyInSecond.length > 0
      ? 'second'
      : 'first'
  const activeSide =
    sideSelection?.key === resultKey ? sideSelection.side : defaultSide
  const setActiveSide = useCallback(
    (side: 'first' | 'second') => {
      setSideSelection({ key: resultKey, side })
    },
    [resultKey],
  )

  const firstDiffDataset = useMemo(
    () =>
      first.dataset && result
        ? {
            ...first.dataset,
            id: `compare-first-${first.dataset.id}`,
            rows: result.onlyInFirst,
          }
        : null,
    [first.dataset, result],
  )

  const secondDiffDataset = useMemo(
    () =>
      second.dataset && result
        ? {
            ...second.dataset,
            id: `compare-second-${second.dataset.id}`,
            rows: result.onlyInSecond,
          }
        : null,
    [second.dataset, result],
  )

  const activeDataset =
    activeSide === 'first' ? firstDiffDataset : secondDiffDataset

  const activeRows =
    activeSide === 'first'
      ? (result?.onlyInFirst.length ?? 0)
      : (result?.onlyInSecond.length ?? 0)

  return (
    <ToolPageShell
      tool={tool}
      aside={
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
            How comparison works
          </p>
          <ul className="mt-3 space-y-2.5 text-xs leading-5 text-slate-600">
            <li className="flex gap-2">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
              Each row is compared across every column.
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
              Duplicate copies are compared as counts, not collapsed.
            </li>
            <li className="flex gap-2">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
              Row order does not affect the match.
            </li>
          </ul>
        </div>
      }
    >
      <div className="space-y-5">
        <Alert tone="info" title="Compare two versions of the same export">
          For the most reliable result, both CSVs should have the same column
          names in the same order. Column values are compared exactly,
          including capitalisation and whitespace.
        </Alert>

        <div className="grid items-stretch gap-4 md:grid-cols-2">
          <CompareSlot
            label="first"
            side={first}
            onFile={(file) => {
              void first.load(file)
              setPage(1)
            }}
          />
          <CompareSlot
            label="second"
            side={second}
            onFile={(file) => {
              void second.load(file)
              setPage(1)
            }}
          />
        </div>

        {!result ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-500">
            <FileDiff className="size-4" aria-hidden="true" />
            Load both CSV files to see the comparison.
          </div>
        ) : (
          <>
            {!result.sameColumns ? (
              <Alert tone="warning" title="Column names do not match exactly">
                Rows are still compared by value, but different column names or
                ordering can create misleading differences. Confirm both files
                came from the same export template.
              </Alert>
            ) : null}

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  First file
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-950">
                  {formatNumber(result.firstRowCount)}
                </p>
                <p className="text-xs text-slate-500">rows</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Second file
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-950">
                  {formatNumber(result.secondRowCount)}
                </p>
                <p className="text-xs text-slate-500">rows</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                  Unchanged
                </p>
                <p className="mt-2 text-2xl font-bold text-emerald-900">
                  {formatNumber(result.unchangedCount)}
                </p>
                <p className="text-xs text-emerald-700">matched rows</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600">
                  Differences
                </p>
                <p className="mt-2 text-2xl font-bold text-amber-900">
                  {formatNumber(
                    result.onlyInFirst.length + result.onlyInSecond.length,
                  )}
                </p>
                <p className="text-xs text-amber-700">unmatched rows</p>
              </div>
            </div>

            {result.onlyInFirst.length === 0 &&
            result.onlyInSecond.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50/60 px-6 py-12 text-center">
                <CheckCircle2
                  className="size-10 text-emerald-600"
                  aria-hidden="true"
                />
                <h2 className="mt-4 text-lg font-semibold text-slate-950">
                  The files contain the same rows
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
                  All {formatNumber(result.firstRowCount)} rows match by value.
                  Row order may still differ between the two files.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white">
                <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSide('first')
                        setPage(1)
                      }}
                      className={cn(
                        'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                        activeSide === 'first'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800',
                      )}
                    >
                      Only in first ({result.onlyInFirst.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSide('second')
                        setPage(1)
                      }}
                      className={cn(
                        'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                        activeSide === 'second'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-800',
                      )}
                    >
                      Only in second ({result.onlyInSecond.length})
                    </button>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={activeRows === 0}
                    onClick={() => {
                      const dataset =
                        activeSide === 'first' ? first.dataset : second.dataset
                      if (!dataset || !activeDataset) return
                      const sourceName =
                        activeSide === 'first'
                          ? first.dataset?.fileName
                          : second.dataset?.fileName
                      downloadCsvRows(
                        `${(sourceName ?? 'csv').replace(/\.csv$/i, '')}-only-in-${activeSide}.csv`,
                        activeDataset.columns.map((column) => column.label),
                        activeDataset.rows.map((row) => row.values),
                      )
                    }}
                  >
                    <Download className="size-4" aria-hidden="true" />
                    Download differences
                  </Button>
                </div>

                <div className="p-4 sm:p-5">
                  {activeDataset && activeRows > 0 ? (
                    <PreviewTable
                      dataset={activeDataset}
                      page={page}
                      pageSize={pageSize}
                      onPageChange={setPage}
                      onPageSizeChange={(size) => {
                        setPageSize(size)
                        setPage(1)
                      }}
                    />
                  ) : (
                    <div className="flex flex-col items-center px-6 py-12 text-center">
                      <ShieldCheck
                        className="size-8 text-emerald-500"
                        aria-hidden="true"
                      />
                      <p className="mt-3 text-sm font-semibold text-slate-800">
                        No rows are unique to this file
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Every row from this side also appears in the other CSV.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-2">
                <ShieldCheck
                  className="size-4 text-emerald-600"
                  aria-hidden="true"
                />
                Both files were processed locally and are still untouched.
              </span>
              <button
                type="button"
                onClick={() => {
                  first.clear()
                  second.clear()
                  setPage(1)
                }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-800"
              >
                Compare different files
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    </ToolPageShell>
  )
}
