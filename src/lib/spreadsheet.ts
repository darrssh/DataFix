import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import type {
  CellValue,
  CompareResult,
  DuplicateAnalysis,
  DuplicateGroup,
  FileKind,
  ParseResult,
  ParseWarning,
  SpreadsheetColumn,
  SpreadsheetDataset,
  SpreadsheetRow,
  ValidationIssue,
  ValidationSummary,
} from '../types/spreadsheet'
import { FILE_LIMITS } from '../types/spreadsheet'

let fallbackId = 0

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}_${crypto.randomUUID()}`
  }
  fallbackId += 1
  return `${prefix}_${Date.now()}_${fallbackId}`
}

function normalizeCell(value: unknown): CellValue {
  if (value === null || value === undefined) return ''
  if (value instanceof Date) return value.toISOString()
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : ''
  }
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE'
  return String(value)
}

interface BuildDatasetInput {
  rawRows: unknown[][]
  fileName: string
  fileType: FileKind
  fileSize: number
  sheetName: string
  sheetNames: string[]
  delimiter?: string
  parseWarnings?: ParseWarning[]
}

function buildColumns(header: CellValue[]): {
  columns: SpreadsheetColumn[]
  duplicateCount: number
  emptyCount: number
} {
  const used = new Set<string>()
  let duplicateCount = 0
  let emptyCount = 0

  const columns = header.map((value, index) => {
    const sourceLabel = String(value ?? '').trim()
    const isBlank = sourceLabel.length === 0
    if (isBlank) emptyCount += 1

    const fallback = `Column ${index + 1}`
    const base = isBlank ? fallback : sourceLabel
    let label = base
    let suffix = 2
    while (used.has(label.toLowerCase())) {
      label = `${base} (${suffix})`
      suffix += 1
    }
    if (label !== base && !isBlank) duplicateCount += 1
    used.add(label.toLowerCase())

    return {
      id: `col_${index + 1}`,
      label,
      sourceLabel,
      index,
      issue: isBlank ? 'empty' : label !== base ? 'duplicate' : null,
    } satisfies SpreadsheetColumn
  })

  return { columns, duplicateCount, emptyCount }
}

export function buildDataset(input: BuildDatasetInput): SpreadsheetDataset {
  const rawRows = input.rawRows.map((row) =>
    Array.isArray(row) ? row.map(normalizeCell) : [],
  )

  while (rawRows.length > 0) {
    const lastRow = rawRows[rawRows.length - 1]
    const isBlank = lastRow.every(
      (value) => String(value ?? '').trim() === '',
    )
    if (!isBlank) break
    rawRows.pop()
  }

  if (rawRows.length === 0 || rawRows.every((row) => row.length === 0)) {
    throw new Error('This sheet does not contain any data.')
  }

  if (rawRows.length - 1 > FILE_LIMITS.maxRows) {
    throw new Error(
      `This file has more than ${FILE_LIMITS.maxRows.toLocaleString()} data rows. Split it into smaller files and try again.`,
    )
  }

  const width = Math.max(0, ...rawRows.map((row) => row.length))
  if (width === 0) {
    throw new Error('This sheet does not contain any columns.')
  }

  const header = Array.from(
    { length: width },
    (_, index) => rawRows[0]?.[index] ?? '',
  )
  const dataRows = rawRows.slice(1)
  const { columns, duplicateCount, emptyCount } = buildColumns(header)
  const warnings: ParseWarning[] = [...(input.parseWarnings ?? [])]

  if (duplicateCount > 0) {
    warnings.push({
      code: 'duplicate_headers',
      message: `${duplicateCount} duplicate column ${
        duplicateCount === 1 ? 'name was' : 'names were'
      } renamed so the table stays usable.`,
    })
  }

  if (emptyCount > 0) {
    warnings.push({
      code: 'empty_headers',
      message: `${emptyCount} empty column ${
        emptyCount === 1 ? 'name was' : 'names were'
      } replaced with a numbered label.`,
    })
  }

  const sourceHeaderLength = rawRows[0]?.length ?? 0
  if (dataRows.some((row) => row.length > sourceHeaderLength)) {
    warnings.push({
      code: 'extra_columns',
      message:
        'Some rows contain more values than the header row. Extra columns were kept with numbered names.',
    })
  }

  const raggedRowCount = dataRows.filter(
    (row) => row.length > 0 && row.length < width,
  ).length
  if (raggedRowCount > 0) {
    warnings.push({
      code: 'ragged_rows',
      message: `${raggedRowCount} ${
        raggedRowCount === 1 ? 'row has' : 'rows have'
      } fewer cells than the header. Missing cells were shown as empty values.`,
    })
  }

  const rows: SpreadsheetRow[] = dataRows.map((row, index) => ({
    id: `row_${index + 1}`,
    values: Array.from({ length: width }, (_, columnIndex) =>
      normalizeCell(row[columnIndex]),
    ),
  }))

  return {
    id: createId('sheet'),
    fileName: input.fileName,
    fileType: input.fileType,
    fileSize: input.fileSize,
    sheetName: input.sheetName,
    sheetNames: input.sheetNames,
    columns,
    rows,
    meta: {
      delimiter: input.delimiter,
      parsedAt: new Date().toISOString(),
      warnings,
    },
  }
}

function normalizeCsvLineEndings(text: string): string {
  let normalized = ''
  let inQuotes = false

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]

    if (character === '"') {
      if (inQuotes && text[index + 1] === '"') {
        normalized += '""'
        index += 1
        continue
      }
      inQuotes = !inQuotes
      normalized += character
      continue
    }

    if (character === '\r' && !inQuotes) {
      if (text[index + 1] === '\n') index += 1
      normalized += '\n'
      continue
    }

    normalized += character
  }

  return normalized
}

export function decodeCsvBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer, 0, Math.min(3, buffer.byteLength))

  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(buffer)
  }
  if (bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(buffer)
  }
  return new TextDecoder('utf-8').decode(buffer)
}

export function parseCsvText(
  text: string,
  fileName: string,
  fileSize: number,
): SpreadsheetDataset {
  const cleanText = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text
  if (cleanText.trim() === '') {
    throw new Error('This CSV file is empty.')
  }
  const normalizedText = normalizeCsvLineEndings(cleanText).replace(/\n+$/, '')
  const parsed = Papa.parse<string[]>(normalizedText, {
    header: false,
    skipEmptyLines: false,
    dynamicTyping: false,
    transformHeader: (header) => header.trim(),
  })

  const fatalError = parsed.errors[0]
  if (fatalError && parsed.data.length === 0) {
    throw new Error(`We could not read this CSV: ${fatalError.message}`)
  }

  if (parsed.data.length === 0) {
    throw new Error('This CSV file is empty.')
  }

  const parseErrors = parsed.errors.filter(
    (error) => error.code !== 'UndetectableDelimiter',
  )
  const parseWarnings: ParseWarning[] =
    parseErrors.length > 0
      ? [
          {
            code: 'parse_errors',
            message:
              'The CSV contained formatting irregularities. We kept the parsed values, but review the preview carefully.',
          },
        ]
      : []

  return buildDataset({
    rawRows: parsed.data,
    fileName,
    fileType: 'csv',
    fileSize,
    sheetName: 'CSV',
    sheetNames: ['CSV'],
    delimiter: parsed.meta.delimiter,
    parseWarnings,
  })
}

export interface ParsedWorkbook {
  dataset: SpreadsheetDataset
  sheetNames: string[]
}

export function parseXlsxBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  fileSize: number,
  requestedSheet?: string,
): ParsedWorkbook {
  const signature = new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength))
  const isZip =
    signature[0] === 0x50 &&
    signature[1] === 0x4b &&
    (signature[2] === 0x03 || signature[2] === 0x05)

  if (!isZip) {
    throw new Error(
      'This does not look like a valid .xlsx workbook. Re-save it in Excel as .xlsx and try again.',
    )
  }

  let workbook: XLSX.WorkBook
  try {
    workbook = XLSX.read(buffer, { type: 'array' })
  } catch {
    throw new Error(
      'We could not read this workbook. It may be damaged, password-protected or in an older .xls format.',
    )
  }

  if (workbook.SheetNames.length === 0) {
    throw new Error('This workbook does not contain any sheets.')
  }

  const readSheetRows = (name: string) => {
    const sheet = workbook.Sheets[name]
    if (!sheet) return null
    return XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      raw: false,
      blankrows: true,
    })
  }

  const hasValues = (rows: unknown[][]) =>
    rows.some((row) =>
      row.some((value) => String(value ?? '').trim() !== ''),
    )

  const requestedExists =
    Boolean(requestedSheet) && workbook.SheetNames.includes(requestedSheet!)
  let sheetName = requestedExists
    ? requestedSheet!
    : workbook.SheetNames[0]
  let rawRows = readSheetRows(sheetName)

  if (!requestedExists && (!rawRows || !hasValues(rawRows))) {
    for (const candidate of workbook.SheetNames.slice(1)) {
      const candidateRows = readSheetRows(candidate)
      if (candidateRows && hasValues(candidateRows)) {
        sheetName = candidate
        rawRows = candidateRows
        break
      }
    }
  }

  if (!rawRows) {
    throw new Error('We could not open that worksheet.')
  }

  if (!hasValues(rawRows)) {
    throw new Error(`The “${sheetName}” sheet is empty. Choose another sheet.`)
  }

  return {
    dataset: buildDataset({
      rawRows,
      fileName,
      fileType: 'xlsx',
      fileSize,
      sheetName,
      sheetNames: workbook.SheetNames,
    }),
    sheetNames: workbook.SheetNames,
  }
}

function canonicalRow(values: CellValue[]): string {
  return JSON.stringify(
    values.map((value) =>
      value === null ? ['null'] : [typeof value, String(value)],
    ),
  )
}

export function analyzeDuplicates(dataset: SpreadsheetDataset): DuplicateAnalysis {
  const rowMap = new Map<
    string,
    { indexes: number[]; ids: string[]; values: CellValue[] }
  >()

  dataset.rows.forEach((row, index) => {
    const signature = canonicalRow(row.values)
    const existing = rowMap.get(signature)
    if (existing) {
      existing.indexes.push(index)
      existing.ids.push(row.id)
    } else {
      rowMap.set(signature, {
        indexes: [index],
        ids: [row.id],
        values: row.values,
      })
    }
  })

  const groups: DuplicateGroup[] = []
  rowMap.forEach((entry, signature) => {
    if (entry.indexes.length > 1) {
      groups.push({
        signature,
        rowIndexes: entry.indexes,
        rowIds: entry.ids,
        values: entry.values,
      })
    }
  })

  groups.sort((a, b) => b.rowIndexes.length - a.rowIndexes.length)

  const duplicateRowCount = groups.reduce(
    (total, group) => total + group.rowIndexes.length - 1,
    0,
  )

  return {
    groups,
    duplicateRowCount,
    uniqueRowCount: dataset.rows.length - duplicateRowCount,
    totalRows: dataset.rows.length,
  }
}

export function removeDuplicateRows(
  dataset: SpreadsheetDataset,
  analysis: DuplicateAnalysis,
): SpreadsheetDataset {
  const idsToRemove = new Set<string>()
  analysis.groups.forEach((group) => {
    group.rowIds.slice(1).forEach((id) => idsToRemove.add(id))
  })

  return {
    ...dataset,
    id: createId('sheet'),
    rows: dataset.rows.filter((row) => !idsToRemove.has(row.id)),
  }
}

export function isBlankRow(row: SpreadsheetRow): boolean {
  return row.values.every(
    (value) => value === null || String(value).trim() === '',
  )
}

export function countBlankRows(dataset: SpreadsheetDataset): number {
  return dataset.rows.filter(isBlankRow).length
}

export function removeBlankRows(
  dataset: SpreadsheetDataset,
): SpreadsheetDataset {
  return {
    ...dataset,
    id: createId('sheet'),
    rows: dataset.rows.filter((row) => !isBlankRow(row)),
  }
}

export function countUntrimmedCells(dataset: SpreadsheetDataset): number {
  let count = 0
  for (const column of dataset.columns) {
    if (column.label !== column.label.trim()) count += 1
  }
  for (const row of dataset.rows) {
    for (const value of row.values) {
      if (typeof value === 'string' && value !== value.trim()) count += 1
    }
  }
  return count
}

export function trimDatasetWhitespace(
  dataset: SpreadsheetDataset,
): SpreadsheetDataset {
  return {
    ...dataset,
    id: createId('sheet'),
    columns: dataset.columns.map((column) => ({
      ...column,
      label: column.label.trim(),
      sourceLabel: column.sourceLabel.trim(),
    })),
    rows: dataset.rows.map((row) => ({
      ...row,
      values: row.values.map((value) =>
        typeof value === 'string' ? value.trim() : value,
      ),
    })),
  }
}

export function datasetToCsv(dataset: SpreadsheetDataset): string {
  const fields = dataset.columns.map((column) => column.label)
  const data = dataset.rows.map((row) =>
    fields.map((_, index) => String(row.values[index] ?? '')),
  )
  return Papa.unparse({ fields, data }, { newline: '\r\n' })
}

export function datasetToXlsx(dataset: SpreadsheetDataset): ArrayBuffer {
  const headers = dataset.columns.map((column) => column.label)
  const data = dataset.rows.map((row) =>
    headers.map((_, index) => row.values[index] ?? ''),
  )
  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...data])
  worksheet['!cols'] = headers.map((header, index) => {
    const longest = data.reduce(
      (max, row) => Math.max(max, String(row[index] ?? '').length),
      header.length,
    )
    return { wch: Math.min(Math.max(longest + 2, 10), 48) }
  })
  const workbook = XLSX.utils.book_new()
  const safeSheetName =
    dataset.sheetName.replace(/[\\/?*[\]:]/g, '').slice(0, 31) || 'Data'
  XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName)
  return XLSX.write(workbook, { type: 'array', bookType: 'xlsx' })
}

export function validateDataset(
  dataset: SpreadsheetDataset,
  analysis = analyzeDuplicates(dataset),
): ValidationSummary {
  const issues: ValidationIssue[] = []

  dataset.meta.warnings.forEach((warning) => {
    if (warning.code === 'duplicate_headers') {
      issues.push({
        code: warning.code,
        severity: 'warning',
        message: warning.message,
      })
    }
    if (warning.code === 'empty_headers') {
      issues.push({
        code: warning.code,
        severity: 'error',
        message: warning.message,
      })
    }
    if (warning.code === 'ragged_rows' || warning.code === 'extra_columns') {
      issues.push({
        code: warning.code,
        severity: 'warning',
        message: warning.message,
      })
    }
    if (warning.code === 'parse_errors') {
      issues.push({
        code: warning.code,
        severity: 'warning',
        message: warning.message,
      })
    }
  })

  if (dataset.rows.length === 0) {
    issues.push({
      code: 'no_rows',
      severity: 'warning',
      message: 'The file has column names but no data rows to validate.',
    })
  }

  if (analysis.duplicateRowCount > 0) {
    issues.push({
      code: 'duplicate_rows',
      severity: 'warning',
      message: `${analysis.duplicateRowCount} duplicate ${
        analysis.duplicateRowCount === 1 ? 'row was' : 'rows were'
      } found across all columns.`,
      rowIndex: analysis.groups[0]?.rowIndexes[1],
    })
  }

  let blankRowCount = 0
  let blankRowExample: number | undefined
  let whitespaceCellCount = 0
  const whitespaceExamples: Array<{
    rowIndex: number
    columnIndex: number
  }> = []
  let emptyCellCount = 0

  dataset.rows.forEach((row, rowIndex) => {
    const allBlank = row.values.every(
      (value) => String(value ?? '').trim() === '',
    )
    if (allBlank) {
      blankRowCount += 1
      blankRowExample ??= rowIndex
    }

    row.values.forEach((value, columnIndex) => {
      const text = String(value ?? '')
      if (text === '') {
        emptyCellCount += 1
        return
      }
      if (text !== text.trim()) {
        whitespaceCellCount += 1
        if (whitespaceExamples.length === 0) {
          whitespaceExamples.push({ rowIndex, columnIndex })
        }
      }
    })
  })

  if (blankRowCount > 0) {
    issues.push({
      code: 'blank_rows',
      severity: 'warning',
      message: `${blankRowCount} completely blank ${
        blankRowCount === 1 ? 'row was' : 'rows were'
      } found.`,
      rowIndex: blankRowExample,
    })
  }

  if (whitespaceCellCount > 0) {
    issues.push({
      code: 'whitespace',
      severity: 'info',
      message: `${whitespaceCellCount} ${
        whitespaceCellCount === 1 ? 'cell has' : 'cells have'
      } leading or trailing whitespace.`,
      rowIndex: whitespaceExamples[0]?.rowIndex,
      columnIndex: whitespaceExamples[0]?.columnIndex,
    })
  }

  if (emptyCellCount > 0) {
    issues.push({
      code: 'empty_cells',
      severity: 'info',
      message: `${emptyCellCount} empty ${
        emptyCellCount === 1 ? 'cell' : 'cells'
      } across the file. Review these before importing.`,
    })
  }

  if (issues.length === 0) {
    issues.push({
      code: 'all_clear',
      severity: 'info',
      message:
        'No structural problems found. Headers are unique and no duplicate or blank rows were detected.',
    })
  }

  return {
    issues,
    errorCount: issues.filter((issue) => issue.severity === 'error').length,
    warningCount: issues.filter((issue) => issue.severity === 'warning')
      .length,
    infoCount: issues.filter((issue) => issue.severity === 'info').length,
    checkedAt: new Date().toISOString(),
  }
}

export function compareDatasets(
  first: SpreadsheetDataset,
  second: SpreadsheetDataset,
): CompareResult {
  const firstGroups = new Map<string, SpreadsheetRow[]>()
  const secondGroups = new Map<string, SpreadsheetRow[]>()

  first.rows.forEach((row) => {
    const signature = canonicalRow(row.values)
    firstGroups.set(signature, [...(firstGroups.get(signature) ?? []), row])
  })
  second.rows.forEach((row) => {
    const signature = canonicalRow(row.values)
    secondGroups.set(signature, [...(secondGroups.get(signature) ?? []), row])
  })

  const signatures = new Set([
    ...firstGroups.keys(),
    ...secondGroups.keys(),
  ])
  const onlyInFirst: SpreadsheetRow[] = []
  const onlyInSecond: SpreadsheetRow[] = []
  let unchangedCount = 0

  signatures.forEach((signature) => {
    const firstRows = firstGroups.get(signature) ?? []
    const secondRows = secondGroups.get(signature) ?? []
    const common = Math.min(firstRows.length, secondRows.length)
    unchangedCount += common
    onlyInFirst.push(...firstRows.slice(common))
    onlyInSecond.push(...secondRows.slice(common))
  })

  const sameColumns =
    first.columns.length === second.columns.length &&
    first.columns.every(
      (column, index) =>
        column.label.toLowerCase() ===
        second.columns[index]?.label.toLowerCase(),
    )

  return {
    onlyInFirst,
    onlyInSecond,
    unchangedCount,
    firstRowCount: first.rows.length,
    secondRowCount: second.rows.length,
    sameColumns,
  }
}

export function duplicateRowIndexSet(analysis: DuplicateAnalysis): Set<number> {
  const indexes = new Set<number>()
  analysis.groups.forEach((group) => {
    group.rowIndexes.slice(1).forEach((index) => indexes.add(index))
  })
  return indexes
}

export function analyzeParsedDataset(dataset: SpreadsheetDataset): ParseResult {
  return { dataset, duplicates: analyzeDuplicates(dataset) }
}

export function createCsvBlob(csv: string): Blob {
  return new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' })
}
