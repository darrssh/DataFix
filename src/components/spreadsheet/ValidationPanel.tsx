import {
  CheckCircle2,
  CircleAlert,
  Info,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react'
import type {
  SpreadsheetDataset,
  ValidationSeverity,
  ValidationSummary,
} from '../../types/spreadsheet'
import { cn, formatNumber } from '../../lib/utils'
import { Badge } from '../ui/Badge'

interface ValidationPanelProps {
  dataset: SpreadsheetDataset
  summary: ValidationSummary
}

const severityConfig: Record<
  ValidationSeverity,
  {
    label: string
    icon: typeof Info
    classes: string
    badge: 'red' | 'amber' | 'blue' | 'green'
  }
> = {
  error: {
    label: 'Error',
    icon: CircleAlert,
    classes: 'border-red-100 bg-red-50/40',
    badge: 'red',
  },
  warning: {
    label: 'Warning',
    icon: TriangleAlert,
    classes: 'border-amber-100 bg-amber-50/40',
    badge: 'amber',
  },
  info: {
    label: 'Info',
    icon: Info,
    classes: 'border-blue-100 bg-blue-50/30',
    badge: 'blue',
  },
}

export function ValidationPanel({
  dataset,
  summary,
}: ValidationPanelProps) {
  const allClear = summary.errorCount === 0 && summary.warningCount === 0

  return (
    <div className="space-y-5">
      <div
        className={cn(
          'flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between',
          allClear
            ? 'border-emerald-200 bg-emerald-50/60'
            : 'border-amber-200 bg-amber-50/50',
        )}
      >
        <div className="flex items-start gap-3">
          <span
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm',
              allClear ? 'text-emerald-600' : 'text-amber-600',
            )}
          >
            {allClear ? (
              <ShieldCheck className="size-5" aria-hidden="true" />
            ) : (
              <ShieldAlert className="size-5" aria-hidden="true" />
            )}
          </span>
          <div>
            <h3 className="font-semibold text-slate-950">
              {allClear
                ? 'Your file looks structurally sound'
                : 'Review these issues before importing'}
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {allClear
                ? `Checked ${formatNumber(dataset.rows.length)} rows and ${formatNumber(
                    dataset.columns.length,
                  )} columns.`
                : `${summary.errorCount} errors and ${summary.warningCount} warnings detected across ${formatNumber(
                    dataset.rows.length,
                  )} rows.`}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Badge tone={summary.errorCount > 0 ? 'red' : 'green'}>
            {summary.errorCount} errors
          </Badge>
          <Badge tone={summary.warningCount > 0 ? 'amber' : 'slate'}>
            {summary.warningCount} warnings
          </Badge>
        </div>
      </div>

      <ul className="space-y-2.5">
        {summary.issues.map((issue, index) => {
          const config = severityConfig[issue.severity]
          const Icon = config.icon
          const column =
            issue.columnIndex !== undefined
              ? dataset.columns[issue.columnIndex]
              : undefined
          return (
            <li
              key={`${issue.code}-${index}`}
              className={cn(
                'flex gap-3 rounded-xl border px-4 py-3',
                config.classes,
              )}
            >
              <Icon
                className={cn(
                  'mt-0.5 size-4 shrink-0',
                  issue.severity === 'error'
                    ? 'text-red-600'
                    : issue.severity === 'warning'
                      ? 'text-amber-600'
                      : 'text-blue-600',
                )}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={config.badge}>{config.label}</Badge>
                  {issue.rowIndex !== undefined ? (
                    <span className="text-xs font-medium text-slate-500">
                      Row {formatNumber(issue.rowIndex + 1)}
                      {column ? ` · ${column.label}` : ''}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-sm leading-6 text-slate-700">
                  {issue.message}
                </p>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="flex items-start gap-2 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500">
        <CheckCircle2
          className="mt-0.5 size-3.5 shrink-0 text-slate-500"
          aria-hidden="true"
        />
        This is a structural review, not a schema-specific validator. Always
        confirm required fields and value formats for your destination
        platform.
      </div>
    </div>
  )
}
