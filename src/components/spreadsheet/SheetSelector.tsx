import { Layers3 } from 'lucide-react'

interface SheetSelectorProps {
  sheets: string[]
  value: string
  onChange: (sheet: string) => void
  disabled?: boolean
  loading?: boolean
}

export function SheetSelector({
  sheets,
  value,
  onChange,
  disabled,
  loading,
}: SheetSelectorProps) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <label
        htmlFor="worksheet-select"
        className="flex items-center gap-1.5 text-xs font-semibold text-slate-600"
      >
        <Layers3 className="size-3.5 text-slate-500" aria-hidden="true" />
        Worksheet
      </label>
      <select
        id="worksheet-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled || loading || sheets.length <= 1}
        className="h-9 min-w-[180px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
      >
        {sheets.map((sheet) => (
          <option key={sheet} value={sheet}>
            {sheet}
          </option>
        ))}
      </select>
      <span className="text-xs text-slate-500">
        {loading
          ? 'Reading worksheet…'
          : `${sheets.length} ${sheets.length === 1 ? 'sheet' : 'sheets'} in workbook`}
      </span>
    </div>
  )
}
