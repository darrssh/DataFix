import type { FileKind, FileValidationResult } from '../types/spreadsheet'
import { FILE_LABELS, FILE_LIMITS } from '../types/spreadsheet'
import { formatBytes } from './utils'

export const ACCEPTED_EXTENSIONS: Record<FileKind, string> = {
  csv: '.csv',
  xlsx: '.xlsx',
}

export function acceptFor(formats: FileKind[]): string {
  return formats
    .flatMap((format) =>
      format === 'csv'
        ? ['.csv', 'text/csv', 'application/csv']
        : [
            '.xlsx',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          ],
    )
    .join(',')
}

export function inferFileKind(file: File): FileKind | null {
  const extension = file.name.split('.').pop()?.toLowerCase()
  if (extension === 'csv') return 'csv'
  if (extension === 'xlsx') return 'xlsx'
  return null
}

export function validateSelectedFile(
  file: File,
  allowedFormats: FileKind[],
): FileValidationResult {
  const kind = inferFileKind(file)

  if (!kind) {
    return {
      valid: false,
      error: 'That file type is not supported. Choose a .csv or .xlsx file.',
    }
  }

  if (!allowedFormats.includes(kind)) {
    return {
      valid: false,
      error: `${FILE_LABELS[kind]} files are not accepted here. Use ${allowedFormats
        .map((format) => FILE_LABELS[format])
        .join(' or ')}.`,
    }
  }

  if (file.size === 0) {
    return { valid: false, error: 'This file is empty. Choose another file.' }
  }

  if (file.size > FILE_LIMITS.maxBytes) {
    return {
      valid: false,
      error: `This file is ${formatBytes(file.size)}. The limit is ${formatBytes(
        FILE_LIMITS.maxBytes,
      )}.`,
    }
  }

  return { valid: true }
}

export function fileFormatLabel(fileName: string): string {
  return fileName.split('.').pop()?.toUpperCase() ?? 'FILE'
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
