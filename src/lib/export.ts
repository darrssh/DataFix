import Papa from 'papaparse'
import type { CellValue, SpreadsheetDataset } from '../types/spreadsheet'
import { downloadBlob } from './files'
import { toolFromPath, trackEvent } from './analytics'
import {
  createCsvBlob,
  datasetToCsv,
  datasetToXlsx,
} from './spreadsheet'

export type ExportFormat = 'csv' | 'xlsx'

export function exportFileName(
  sourceName: string,
  format: ExportFormat,
  suffix = '-cleaned',
): string {
  const base = sourceName.replace(/\.(csv|xlsx)$/i, '') || 'datafix-export'
  return `${base}${suffix}.${format}`
}

export function downloadDataset(
  dataset: SpreadsheetDataset,
  format: ExportFormat,
  suffix = '-cleaned',
): void {
  const filename = exportFileName(dataset.fileName, format, suffix)
  trackEvent('file_download', { format, suffix, tool: toolFromPath() })

  if (format === 'csv') {
    downloadBlob(createCsvBlob(datasetToCsv(dataset)), filename)
    return
  }

  const bytes = datasetToXlsx(dataset)
  downloadBlob(
    new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    filename,
  )
}

export function downloadCsvRows(
  filename: string,
  headers: string[],
  rows: CellValue[][],
): void {
  trackEvent('file_download', {
    format: 'csv',
    suffix: 'rows',
    tool: toolFromPath(),
  })
  const csv = Papa.unparse(
    {
      fields: headers,
      data: rows.map((row) =>
        headers.map((_, index) => String(row[index] ?? '')),
      ),
    },
    { newline: '\r\n' },
  )
  downloadBlob(createCsvBlob(csv), filename)
}

export function downloadCsvText(filename: string, csv: string): void {
  trackEvent('file_download', {
    format: 'csv',
    suffix: 'text',
    tool: toolFromPath(),
  })
  downloadBlob(createCsvBlob(csv), filename)
}
