export type FileKind = 'csv' | 'xlsx'

export type CellValue = string | number | boolean | null

export interface SpreadsheetColumn {
  id: string
  label: string
  sourceLabel: string
  index: number
  issue: 'empty' | 'duplicate' | null
}

export interface SpreadsheetRow {
  id: string
  values: CellValue[]
}

export type ParseWarningCode =
  | 'duplicate_headers'
  | 'empty_headers'
  | 'extra_columns'
  | 'ragged_rows'
  | 'parse_errors'

export interface ParseWarning {
  code: ParseWarningCode
  message: string
}

export interface SpreadsheetDataset {
  id: string
  fileName: string
  fileType: FileKind
  fileSize: number
  sheetName: string
  sheetNames: string[]
  columns: SpreadsheetColumn[]
  rows: SpreadsheetRow[]
  meta: {
    delimiter?: string
    parsedAt: string
    warnings: ParseWarning[]
  }
}

export interface DuplicateGroup {
  signature: string
  rowIndexes: number[]
  rowIds: string[]
  values: CellValue[]
}

export interface DuplicateAnalysis {
  groups: DuplicateGroup[]
  duplicateRowCount: number
  uniqueRowCount: number
  totalRows: number
}

export type ValidationSeverity = 'error' | 'warning' | 'info'

export interface ValidationIssue {
  code: string
  severity: ValidationSeverity
  message: string
  rowIndex?: number
  columnIndex?: number
}

export interface ValidationSummary {
  issues: ValidationIssue[]
  errorCount: number
  warningCount: number
  infoCount: number
  checkedAt: string
}

export interface ParseResult {
  dataset: SpreadsheetDataset
  duplicates: DuplicateAnalysis
}

export interface CompareResult {
  onlyInFirst: SpreadsheetRow[]
  onlyInSecond: SpreadsheetRow[]
  unchangedCount: number
  firstRowCount: number
  secondRowCount: number
  sameColumns: boolean
}

export interface FileValidationResult {
  valid: boolean
  error?: string
}

export const FILE_LIMITS = {
  maxBytes: 25 * 1024 * 1024,
  maxRows: 250_000,
} as const

export const FILE_LABELS: Record<FileKind, string> = {
  csv: 'CSV',
  xlsx: 'XLSX',
}
