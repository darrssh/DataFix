import {
  CheckCircle2,
  CopyX,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import type {
  DuplicateAnalysis,
  SpreadsheetDataset,
} from '../../types/spreadsheet'
import { formatNumber } from '../../lib/utils'
import { Alert } from '../ui/Alert'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

interface DuplicatePanelProps {
  dataset: SpreadsheetDataset
  analysis: DuplicateAnalysis
  onRequestRemove: () => void
}

export function DuplicatePanel({
  dataset,
  analysis,
  onRequestRemove,
}: DuplicatePanelProps) {
  if (analysis.duplicateRowCount === 0) {
    return (
      <div>
        <div className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50/60 px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
            No duplicate rows found
          </h3>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
            All {formatNumber(analysis.totalRows)} rows are unique when every
            column is compared. Your file is ready for the next step.
          </p>
          <Badge tone="green" className="mt-4">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Duplicate check passed
          </Badge>
        </div>
      </div>
    )
  }

  const shownGroups = analysis.groups.slice(0, 12)

  return (
    <div className="space-y-5">
      <Alert
        tone="warning"
        title={`${formatNumber(analysis.duplicateRowCount)} duplicate ${
          analysis.duplicateRowCount === 1 ? 'row' : 'rows'
        } found`}
      >
        {formatNumber(analysis.groups.length)} duplicate{' '}
        {analysis.groups.length === 1 ? 'set was' : 'sets were'} detected across
        all columns. Review the repeated values below before applying a change.
        Removal keeps the first occurrence of each row.
      </Alert>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CopyX className="size-4 text-amber-500" aria-hidden="true" />
          <span>
            {formatNumber(analysis.uniqueRowCount)} unique rows will remain
          </span>
        </div>
        <Button onClick={onRequestRemove}>
          <Sparkles className="size-4" aria-hidden="true" />
          Remove {formatNumber(analysis.duplicateRowCount)} duplicates
        </Button>
      </div>

      <div className="space-y-3">
        {shownGroups.map((group, groupIndex) => (
          <div
            key={group.signature}
            className="overflow-hidden rounded-xl border border-slate-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-800">
                  Duplicate set {groupIndex + 1}
                </span>
                <Badge tone="amber">
                  {group.rowIndexes.length} copies
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {group.rowIndexes.map((rowIndex, index) => (
                  <Badge
                    key={`${group.signature}-${rowIndex}`}
                    tone={index === 0 ? 'green' : 'slate'}
                    title={
                      index === 0
                        ? 'First occurrence is kept'
                        : 'This copy will be removed'
                    }
                  >
                    Row {formatNumber(rowIndex + 1)}
                  </Badge>
                ))}
              </div>
            </div>
            <dl className="grid gap-x-6 gap-y-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
              {dataset.columns.map((column, columnIndex) => (
                <div key={column.id} className="min-w-0">
                  <dt className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                    {column.label}
                  </dt>
                  <dd
                    className="mt-0.5 truncate text-sm text-slate-700"
                    title={String(group.values[columnIndex] ?? '')}
                  >
                    {String(group.values[columnIndex] ?? '') || (
                      <span className="text-slate-300">Empty</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      {analysis.groups.length > shownGroups.length ? (
        <p className="text-center text-xs text-slate-500">
          Showing {shownGroups.length} of {formatNumber(analysis.groups.length)}{' '}
          duplicate sets. The removal preview includes all of them.
        </p>
      ) : null}
    </div>
  )
}
