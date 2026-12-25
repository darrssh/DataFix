import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  RotateCcw,
  Rows3,
  Scissors,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type {
  DuplicateAnalysis,
  FileKind,
  SpreadsheetDataset,
} from '../../types/spreadsheet'
import { FILE_LABELS } from '../../types/spreadsheet'
import { toolFromPath, trackEvent } from '../../lib/analytics'
import { downloadDataset } from '../../lib/export'
import { validateSelectedFile } from '../../lib/files'
import {
  analyzeDuplicates,
  countBlankRows,
  countUntrimmedCells,
  removeBlankRows,
  removeDuplicateRows,
  trimDatasetWhitespace,
  validateDataset,
} from '../../lib/spreadsheet'
import { useSpreadsheetParser } from '../../lib/useSpreadsheetParser'
import { cn, formatNumber, pluralize } from '../../lib/utils'
import { Alert } from '../ui/Alert'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { DuplicatePanel } from './DuplicatePanel'
import { FileDropzone } from './FileDropzone'
import { PreviewTable } from './PreviewTable'
import { StatsGrid } from './StatsGrid'
import { SheetSelector } from './SheetSelector'
import { ValidationPanel } from './ValidationPanel'

export type WorkbenchMode = 'clean' | 'duplicates' | 'convert' | 'validate'

interface SpreadsheetWorkbenchProps {
  formats: FileKind[]
  mode: WorkbenchMode
  initialFile?: File | null
  onInitialFileConsumed?: () => void
}

type WorkbenchTab = 'preview' | 'duplicates' | 'validation'

interface RemovalSummary {
  removedCount: number
  beforeCount: number
  afterCount: number
  title?: string
  message?: string
}

const modeStartTab: Record<WorkbenchMode, WorkbenchTab> = {
  clean: 'preview',
  duplicates: 'duplicates',
  convert: 'preview',
  validate: 'validation',
}

export function SpreadsheetWorkbench({
  formats,
  mode,
  initialFile,
  onInitialFileConsumed,
}: SpreadsheetWorkbenchProps) {
  const parseFile = useSpreadsheetParser()
  const consumedFileRef = useRef<File | null>(null)

  const [file, setFile] = useState<File | null>(null)
  const [original, setOriginal] = useState<SpreadsheetDataset | null>(null)
  const [working, setWorking] = useState<SpreadsheetDataset | null>(null)
  const [initialAnalysis, setInitialAnalysis] =
    useState<DuplicateAnalysis | null>(null)
  const [analysis, setAnalysis] = useState<DuplicateAnalysis | null>(null)
  const [isParsing, setIsParsing] = useState(false)
  const [parseError, setParseError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<WorkbenchTab>(
    modeStartTab[mode],
  )
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [removal, setRemoval] = useState<RemovalSummary | null>(null)

  const showDuplicates = mode !== 'convert'
  const showValidation = mode === 'validate'
  const showCleanup = mode === 'clean' || mode === 'duplicates'
  const blankRowCount = showCleanup && working ? countBlankRows(working) : 0
  const untrimmedCellCount =
    showCleanup && working ? countUntrimmedCells(working) : 0
  const hasChanges =
    Boolean(original && working) && original?.id !== working?.id

  const loadFile = useCallback(
    async (nextFile: File, sheetName?: string) => {
      const validation = validateSelectedFile(nextFile, formats)
      if (!validation.valid) {
        setParseError(validation.error ?? 'That file could not be opened.')
        return
      }

      setFile(nextFile)
      setIsParsing(true)
      setParseError(null)
      setRemoval(null)
      setConfirmOpen(false)

      try {
        const result = await parseFile(nextFile, sheetName)
        setOriginal(result.dataset)
        setWorking(result.dataset)
        setInitialAnalysis(result.duplicates)
        setAnalysis(result.duplicates)
        setPage(1)
        setActiveTab(modeStartTab[mode])
      } catch (error) {
        setOriginal(null)
        setWorking(null)
        setInitialAnalysis(null)
        setAnalysis(null)
        setFile(null)
        setParseError(
          error instanceof Error
            ? error.message
            : 'We could not read that file. Please try again.',
        )
      } finally {
        setIsParsing(false)
      }
    },
    [formats, mode, parseFile],
  )

  useEffect(() => {
    if (
      !initialFile ||
      consumedFileRef.current === initialFile
    ) {
      return
    }
    consumedFileRef.current = initialFile
    void loadFile(initialFile)
    onInitialFileConsumed?.()
  }, [initialFile, loadFile, onInitialFileConsumed])

  const handleSheetChange = async (sheetName: string) => {
    if (!file || sheetName === working?.sheetName) return
    setIsParsing(true)
    setParseError(null)
    try {
      const result = await parseFile(file, sheetName)
      setOriginal(result.dataset)
      setWorking(result.dataset)
      setInitialAnalysis(result.duplicates)
      setAnalysis(result.duplicates)
      setRemoval(null)
      setPage(1)
      setActiveTab(modeStartTab[mode])
    } catch (error) {
      setParseError(
        error instanceof Error
          ? error.message
          : 'We could not read that worksheet.',
      )
    } finally {
      setIsParsing(false)
    }
  }

  const handleConfirmRemoval = () => {
    if (!working || !analysis) return
    trackEvent('clean_complete', {
      action: 'remove_duplicates',
      tool: toolFromPath(),
    })
    const next = removeDuplicateRows(working, analysis)
    setWorking(next)
    setAnalysis(analyzeDuplicates(next))
    setRemoval({
      removedCount: analysis.duplicateRowCount,
      beforeCount: working.rows.length,
      afterCount: next.rows.length,
    })
    setConfirmOpen(false)
    setPage(1)
    setActiveTab('preview')
  }

  const handleTrimWhitespace = () => {
    if (!working) return
    const changed = countUntrimmedCells(working)
    if (changed === 0) return
    trackEvent('clean_complete', {
      action: 'trim_whitespace',
      tool: toolFromPath(),
    })
    const next = trimDatasetWhitespace(working)
    setWorking(next)
    setAnalysis(analyzeDuplicates(next))
    setRemoval({
      removedCount: changed,
      beforeCount: working.rows.length,
      afterCount: next.rows.length,
      title: `${pluralize(changed, 'cell')} trimmed`,
      message: `Whitespace was trimmed from ${formatNumber(changed)} cells (headers included). The original file data is still in memory and has not been modified.`,
    })
    setPage(1)
  }

  const handleRemoveBlankRows = () => {
    if (!working) return
    const removed = countBlankRows(working)
    if (removed === 0) return
    trackEvent('clean_complete', {
      action: 'remove_blank_rows',
      tool: toolFromPath(),
    })
    const next = removeBlankRows(working)
    setWorking(next)
    setAnalysis(analyzeDuplicates(next))
    setRemoval({
      removedCount: removed,
      beforeCount: working.rows.length,
      afterCount: next.rows.length,
      title: `${pluralize(removed, 'blank row')} removed`,
    })
    setPage(1)
  }

  const handleRestore = () => {
    if (!original || !initialAnalysis) return
    setWorking(original)
    setAnalysis(initialAnalysis)
    setRemoval(null)
    setPage(1)
    setActiveTab(modeStartTab[mode])
  }

  const handleStartOver = () => {
    setFile(null)
    setOriginal(null)
    setWorking(null)
    setInitialAnalysis(null)
    setAnalysis(null)
    setRemoval(null)
    setParseError(null)
    setPage(1)
    setConfirmOpen(false)
  }

  const validation = useMemo(
    () =>
      working && analysis
        ? validateDataset(working, analysis)
        : null,
    [working, analysis],
  )

  if (!working || !original || !analysis) {
    return (
      <div>
        {parseError ? (
          <Alert tone="error" className="mb-4" title="File could not be read">
            {parseError}
          </Alert>
        ) : null}

        <FileDropzone
          formats={formats}
          onFile={(nextFile) => void loadFile(nextFile)}
          disabled={isParsing}
          title={
            isParsing
              ? 'Reading your file locally…'
              : mode === 'convert'
                ? 'Drop the CSV you want to convert'
                : undefined
          }
          description={
            isParsing
              ? 'Parsing rows and checking for duplicates. Large files can take a few seconds.'
              : mode === 'convert'
                ? 'Preview every row first, then download a clean XLSX workbook. Nothing leaves your browser.'
                : undefined
          }
        />

        {isParsing ? (
          <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50/50 px-4 py-3 text-sm font-medium text-blue-800">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Processing in a background worker
          </div>
        ) : null}

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            'Rows, columns and duplicate counts',
            'Paginated preview before changes',
            'Download as CSV or Excel',
          ].map((item) => (
            <div
              key={item}
              className="flex items-start gap-2 rounded-xl border border-slate-200 px-3.5 py-3 text-xs leading-5 text-slate-600"
            >
              <CheckCircle2
                className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              {item}
            </div>
          ))}
        </div>
      </div>
    )
  }

  const tabs: Array<{
    key: WorkbenchTab
    label: string
    count?: number
    show: boolean
  }> = [
    { key: 'preview', label: 'Data preview', show: true },
    {
      key: 'duplicates',
      label: 'Duplicates',
      count: analysis.duplicateRowCount,
      show: showDuplicates,
    },
    {
      key: 'validation',
      label: 'Validation',
      count: validation
        ? validation.errorCount + validation.warningCount
        : undefined,
      show: showValidation,
    },
  ]
  const visibleTabs = tabs.filter((tab) => tab.show)

  const nextStep = hasChanges
    ? {
        text: 'Your cleaned file is ready. Download the working copy or restore the original.',
        label: 'Download cleaned XLSX',
        onClick: () => downloadDataset(working, 'xlsx'),
      }
    : mode === 'convert'
      ? {
          text:
            analysis.duplicateRowCount > 0
              ? 'Your XLSX is ready. Duplicate rows are preserved unless you review them.'
              : 'Your XLSX is ready to download. Nothing has been changed.',
          label: 'Download Excel',
          onClick: () => downloadDataset(working, 'xlsx'),
        }
      : analysis.duplicateRowCount > 0
        ? {
            text: `${formatNumber(
              analysis.duplicateRowCount,
            )} duplicate rows are ready for review. Nothing has been removed yet.`,
            label: 'Review duplicates',
            onClick: () => setActiveTab('duplicates'),
          }
        : showValidation
          ? {
              text: 'No duplicate rows were found. Review the structural validation report.',
              label: 'Review validation',
              onClick: () => setActiveTab('validation'),
            }
          : {
              text: 'No duplicate rows were detected. Preview the data or download the file.',
              label: 'Download XLSX',
              onClick: () => downloadDataset(working, 'xlsx'),
            }

  return (
    <div className="space-y-5">
      {parseError ? (
        <Alert
          tone="error"
          title="Could not switch worksheet"
          action={
            <button
              type="button"
              onClick={() => setParseError(null)}
              className="rounded-md p-1 text-red-500 hover:bg-red-100"
              aria-label="Dismiss error"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          }
        >
          {parseError}
        </Alert>
      ) : null}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              {working.fileType === 'csv' ? (
                <FileText className="size-5" aria-hidden="true" />
              ) : (
                <FileSpreadsheet className="size-5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p
                  className="truncate text-sm font-semibold text-slate-950"
                  title={working.fileName}
                >
                  {working.fileName}
                </p>
                <Badge tone="slate">
                  {FILE_LABELS[working.fileType]}
                </Badge>
                {hasChanges ? (
                  <Badge tone="green">Cleaned version</Badge>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {formatNumber(working.rows.length)} rows ·{' '}
                {formatNumber(working.columns.length)} columns
                {working.meta.delimiter
                  ? ` · “${working.meta.delimiter}” delimiter`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                downloadDataset(working, 'csv')
              }}
            >
              <Download className="size-4" aria-hidden="true" />
              CSV
            </Button>
            <Button
              variant={mode === 'convert' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => {
                downloadDataset(working, 'xlsx')
              }}
            >
              <Download className="size-4" aria-hidden="true" />
              Excel
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleStartOver}
              title="Upload a different file"
            >
              <Upload className="size-4" aria-hidden="true" />
              New file
            </Button>
          </div>
        </div>

        {working.sheetNames.length > 1 ? (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <SheetSelector
              sheets={working.sheetNames}
              value={working.sheetName}
              onChange={(sheetName) => void handleSheetChange(sheetName)}
              loading={isParsing}
            />
          </div>
        ) : null}
      </div>

      {removal ? (
        <Alert
          tone="success"
          title={
            removal.title ??
            `${pluralize(removal.removedCount, 'duplicate row')} removed`
          }
          action={
            <Button variant="secondary" size="sm" onClick={handleRestore}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Restore original
            </Button>
          }
        >
          {removal.message ?? (
            <>
              {formatNumber(removal.beforeCount)} rows became{' '}
              {formatNumber(removal.afterCount)}. The original file data is
              still in memory and has not been modified. Download the cleaned
              version above when you are ready.
            </>
          )}
        </Alert>
      ) : null}

      {working.meta.warnings.length > 0 && mode !== 'validate' ? (
        <Alert tone="warning" title="Review the parsed structure">
          <ul className="space-y-1">
            {working.meta.warnings.map((warning) => (
              <li key={warning.code}>{warning.message}</li>
            ))}
          </ul>
        </Alert>
      ) : null}

      <StatsGrid
        dataset={working}
        duplicateCount={analysis.duplicateRowCount}
        showDuplicates={showDuplicates}
      />

      {showCleanup ? (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <span className="text-sm font-semibold text-slate-900">
            Quick clean:
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={untrimmedCellCount === 0}
            onClick={handleTrimWhitespace}
          >
            <Scissors className="size-4" aria-hidden="true" />
            Trim whitespace ({formatNumber(untrimmedCellCount)})
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={blankRowCount === 0}
            onClick={handleRemoveBlankRows}
          >
            <Rows3 className="size-4" aria-hidden="true" />
            Remove blank rows ({formatNumber(blankRowCount)})
          </Button>
          <span className="text-xs text-slate-500">
            Applies to the working copy only - restore the original anytime.
          </span>
        </div>
      ) : null}

      <div className="rounded-2xl border border-slate-200 bg-white">
        {visibleTabs.length > 1 ? (
          <div
            role="tablist"
            aria-label="Spreadsheet views"
            className="flex gap-1 overflow-x-auto border-b border-slate-200 px-3 pt-3 sm:px-4"
          >
            {visibleTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                id={`spreadsheet-tab-${tab.key}`}
                aria-selected={activeTab === tab.key}
                aria-controls={`spreadsheet-panel-${tab.key}`}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'relative flex shrink-0 items-center gap-2 rounded-t-lg px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/15',
                  activeTab === tab.key
                    ? 'bg-blue-50/70 text-blue-800'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800',
                )}
              >
                {tab.label}
                {tab.count !== undefined && tab.count > 0 ? (
                  <span
                    className={cn(
                      'inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                      tab.key === 'duplicates'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-200 text-slate-700',
                    )}
                  >
                    {formatNumber(tab.count)}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        ) : null}

        <div className="p-4 sm:p-5">
          {activeTab === 'preview' ? (
            <div
              role="tabpanel"
              id="spreadsheet-panel-preview"
              aria-labelledby="spreadsheet-tab-preview"
            >
              <PreviewTable
                dataset={working}
                duplicateIndexes={
                  showDuplicates
                    ? new Set(
                        analysis.groups.flatMap((group) =>
                          group.rowIndexes.slice(1),
                        ),
                      )
                    : undefined
                }
                page={page}
                pageSize={pageSize}
                onPageChange={(nextPage) => {
                  setPage(nextPage)
                }}
                onPageSizeChange={(nextSize) => {
                  setPageSize(nextSize)
                  setPage(1)
                }}
              />
            </div>
          ) : null}

          {activeTab === 'duplicates' && showDuplicates ? (
            <div
              role="tabpanel"
              id="spreadsheet-panel-duplicates"
              aria-labelledby="spreadsheet-tab-duplicates"
            >
              <DuplicatePanel
                dataset={working}
                analysis={analysis}
                onRequestRemove={() => setConfirmOpen(true)}
              />
            </div>
          ) : null}

          {activeTab === 'validation' && showValidation && validation ? (
            <div
              role="tabpanel"
              id="spreadsheet-panel-validation"
              aria-labelledby="spreadsheet-tab-validation"
            >
              <ValidationPanel dataset={working} summary={validation} />
            </div>
          ) : null}
        </div>
      </div>

      {hasChanges ? (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2 text-sm text-slate-600">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            Duplicate rows were removed from the working copy only.
          </div>
          <Button variant="ghost" size="sm" onClick={handleRestore}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Undo changes
          </Button>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          <span className="font-semibold text-slate-900">Next step:</span>{' '}
          {nextStep.text}
        </p>
        <button
          type="button"
          className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800"
          onClick={nextStep.onClick}
        >
          {nextStep.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={`Remove ${pluralize(analysis.duplicateRowCount, 'duplicate row')}?`}
        description="This change only affects the working copy in this browser tab. You can undo it or restore the original at any time."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirmRemoval}>
              <Sparkles className="size-4" aria-hidden="true" />
              Remove duplicates
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-slate-50 p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Current
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {formatNumber(working.rows.length)}
              </p>
              <p className="text-[11px] text-slate-500">rows</p>
            </div>
            <div className="rounded-xl bg-red-50 p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-red-500">
                Remove
              </p>
              <p className="mt-1 text-xl font-bold text-red-700">
                {formatNumber(analysis.duplicateRowCount)}
              </p>
              <p className="text-[11px] text-red-600">duplicates</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                Keep
              </p>
              <p className="mt-1 text-xl font-bold text-emerald-800">
                {formatNumber(analysis.uniqueRowCount)}
              </p>
              <p className="text-[11px] text-emerald-700">unique rows</p>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 text-slate-600">
            <p className="font-medium text-slate-900">
              How duplicates are chosen
            </p>
            <p className="mt-1">
              Rows are matched only when every column has the same value. The
              first occurrence of each duplicate set is kept; later copies are
              removed.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  )
}
