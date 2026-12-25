import { Columns3, CopyX, HardDrive, Rows3 } from 'lucide-react'
import type { SpreadsheetDataset } from '../../types/spreadsheet'
import { cn, formatBytes, formatNumber } from '../../lib/utils'

interface StatsGridProps {
  dataset: SpreadsheetDataset
  duplicateCount: number
  showDuplicates?: boolean
}

interface StatCardProps {
  label: string
  value: string
  hint: string
  icon: typeof Rows3
  tone?: 'default' | 'amber' | 'blue'
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
          {label}
        </p>
        <Icon
          className={cn(
            'size-4',
            tone === 'amber'
              ? 'text-amber-500'
              : tone === 'blue'
                ? 'text-blue-500'
                : 'text-slate-300',
          )}
          aria-hidden="true"
        />
      </div>
      <p className="mt-2 text-2xl font-bold tracking-[-0.03em] text-slate-950">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-slate-500">{hint}</p>
    </div>
  )
}

export function StatsGrid({
  dataset,
  duplicateCount,
  showDuplicates = true,
}: StatsGridProps) {
  return (
    <div
      className={cn(
        'grid gap-3',
        showDuplicates
          ? 'grid-cols-2 lg:grid-cols-4'
          : 'grid-cols-2 lg:grid-cols-3',
      )}
    >
      <StatCard
        label="Data rows"
        value={formatNumber(dataset.rows.length)}
        hint={
          dataset.rows.length === 1 ? '1 record loaded' : 'records loaded'
        }
        icon={Rows3}
        tone="blue"
      />
      <StatCard
        label="Columns"
        value={formatNumber(dataset.columns.length)}
        hint="detected in header"
        icon={Columns3}
      />
      {showDuplicates ? (
        <StatCard
          label="Duplicates"
          value={formatNumber(duplicateCount)}
          hint={
            duplicateCount === 0
              ? 'no repeated rows'
              : 'rows can be removed'
          }
          icon={CopyX}
          tone={duplicateCount > 0 ? 'amber' : 'default'}
        />
      ) : null}
      <StatCard
        label="File size"
        value={formatBytes(dataset.fileSize)}
        hint={dataset.fileType.toUpperCase()}
        icon={HardDrive}
      />
    </div>
  )
}
