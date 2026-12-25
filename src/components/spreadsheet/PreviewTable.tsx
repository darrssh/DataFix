import {
  ChevronLeft,
  ChevronRight,
  Rows3,
  TriangleAlert,
} from 'lucide-react'
import type { SpreadsheetDataset } from '../../types/spreadsheet'
import { cn, formatNumber } from '../../lib/utils'

interface PreviewTableProps {
  dataset: SpreadsheetDataset
  duplicateIndexes?: Set<number>
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

function visiblePages(current: number, total: number): Array<number | 'gap'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages: Array<number | 'gap'> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) pages.push('gap')
  for (let page = start; page <= end; page += 1) pages.push(page)
  if (end < total - 1) pages.push('gap')
  pages.push(total)
  return pages
}

export function PreviewTable({
  dataset,
  duplicateIndexes,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PreviewTableProps) {
  const totalPages = Math.max(1, Math.ceil(dataset.rows.length / pageSize))
  const currentPage = Math.min(Math.max(page, 1), totalPages)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, dataset.rows.length)
  const pageRows = dataset.rows.slice(startIndex, endIndex)
  const pages = visiblePages(currentPage, totalPages)

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <div className="max-h-[540px] overflow-auto">
          <table className="w-full min-w-max border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-slate-50">
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-20 w-16 border-b border-r border-slate-200 bg-slate-50 px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                >
                  Row
                </th>
                {dataset.columns.map((column) => (
                  <th
                    key={column.id}
                    scope="col"
                    className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-700"
                  >
                    <span className="flex items-center gap-1.5 whitespace-nowrap">
                      {column.label}
                      {column.issue ? (
                        <TriangleAlert
                          className="size-3.5 text-amber-500"
                          aria-label={
                            column.issue === 'empty'
                              ? 'Generated column name'
                              : 'Duplicate column name was renamed'
                          }
                        />
                      ) : null}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row, pageIndex) => {
                const absoluteIndex = startIndex + pageIndex
                const isDuplicate = duplicateIndexes?.has(absoluteIndex)
                return (
                  <tr
                    key={row.id}
                    className={cn(
                      'border-b border-slate-100 last:border-0',
                      isDuplicate ? 'bg-amber-50/70' : 'bg-white',
                    )}
                  >
                    <td
                      className={cn(
                        'sticky left-0 z-[1] border-r border-slate-200 px-3 py-2.5 text-right text-xs tabular-nums',
                        isDuplicate
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-white text-slate-500',
                      )}
                    >
                      {formatNumber(absoluteIndex + 1)}
                    </td>
                    {dataset.columns.map((column, columnIndex) => {
                      const rawValue = row.values[columnIndex]
                      const value = rawValue === null ? '' : String(rawValue)
                      return (
                        <td
                          key={column.id}
                          className="max-w-[280px] truncate px-4 py-2.5 text-slate-700"
                          title={value}
                        >
                          {value === '' ? (
                            <span className="text-slate-300">—</span>
                          ) : (
                            value
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {dataset.rows.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <Rows3 className="size-8 text-slate-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              No data rows in this sheet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              The header row was read successfully, but there is nothing below
              it.
            </p>
          </div>
        ) : null}
      </div>

      {dataset.rows.length > 0 ? (
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>
              Showing {formatNumber(startIndex + 1)}–
              {formatNumber(endIndex)} of {formatNumber(dataset.rows.length)}
            </span>
            <label className="flex items-center gap-1.5">
              <span className="hidden sm:inline">Rows per page</span>
              <select
                value={pageSize}
                onChange={(event) =>
                  onPageSizeChange(Number(event.target.value))
                }
                className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                aria-label="Rows per page"
              >
                {[10, 25, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              className="flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>

            {pages.map((item, index) =>
              item === 'gap' ? (
                <span
                  key={`gap-${index}`}
                  className="px-1 text-xs text-slate-500"
                >
                  …
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => onPageChange(item)}
                  aria-current={item === currentPage ? 'page' : undefined}
                  className={cn(
                    'flex size-8 items-center justify-center rounded-lg text-xs font-semibold transition-colors',
                    item === currentPage
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 text-slate-600 hover:bg-slate-50',
                  )}
                >
                  {item}
                </button>
              ),
            )}

            <button
              type="button"
              className="flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
