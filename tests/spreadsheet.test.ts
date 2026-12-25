import { describe, expect, it } from 'vitest'
import * as XLSX from 'xlsx'
import {
  analyzeDuplicates,
  compareDatasets,
  countBlankRows,
  countUntrimmedCells,
  datasetToCsv,
  datasetToXlsx,
  decodeCsvBuffer,
  parseCsvText,
  parseXlsxBuffer,
  removeBlankRows,
  removeDuplicateRows,
  trimDatasetWhitespace,
  validateDataset,
} from '../src/lib/spreadsheet'

describe('CSV processing', () => {
  const csv = [
    'Name,Email,Email,,Name',
    'Ada Lovelace,ada@example.com,ada@example.com,first,Ada',
    'Grace Hopper,grace@example.com,grace@example.com,second,Grace',
    'Ada Lovelace,ada@example.com,ada@example.com,first,Ada',
    'Ada Lovelace,ada@example.com,ada@example.com,first,Ada',
    '',
  ].join('\n')

  it('parses headers, renames duplicates and keeps every row', () => {
    const dataset = parseCsvText(csv, 'customers.csv', csv.length)

    expect(dataset.rows).toHaveLength(4)
    expect(dataset.columns).toHaveLength(5)
    expect(dataset.columns.map((column) => column.label)).toEqual([
      'Name',
      'Email',
      'Email (2)',
      'Column 4',
      'Name (2)',
    ])
    expect(dataset.meta.warnings.map((warning) => warning.code)).toContain(
      'duplicate_headers',
    )
    expect(dataset.meta.warnings.map((warning) => warning.code)).toContain(
      'empty_headers',
    )
  })

  it('detects duplicates, removes only later copies and preserves the original', () => {
    const dataset = parseCsvText(csv, 'customers.csv', csv.length)
    const analysis = analyzeDuplicates(dataset)

    expect(analysis.duplicateRowCount).toBe(2)
    expect(analysis.uniqueRowCount).toBe(2)
    expect(analysis.groups).toHaveLength(1)

    const cleaned = removeDuplicateRows(dataset, analysis)

    expect(cleaned.rows).toHaveLength(2)
    expect(cleaned.rows[0].values[0]).toBe('Ada Lovelace')
    expect(cleaned.rows[1].values[0]).toBe('Grace Hopper')
    expect(dataset.rows).toHaveLength(4)
    expect(analyzeDuplicates(cleaned).duplicateRowCount).toBe(0)
  })

  it('exports a CSV that can be parsed back with matching rows', () => {
    const dataset = parseCsvText(csv, 'customers.csv', csv.length)
    const cleaned = removeDuplicateRows(dataset, analyzeDuplicates(dataset))
    const exported = datasetToCsv(cleaned)
    const reparsed = parseCsvText(exported, 'customers-cleaned.csv', exported.length)

    expect(reparsed.columns.map((column) => column.label)).toEqual(
      cleaned.columns.map((column) => column.label),
    )
    expect(reparsed.rows.map((row) => row.values)).toEqual(
      cleaned.rows.map((row) => row.values),
    )
  })

  it('keeps ragged rows, pads missing cells and warns about empty headers', () => {
    const dataset = parseCsvText(
      'Name,,Email\nAda,UK\n"Hopper, Grace",US,grace@example.com,extra',
      'ragged.csv',
      100,
    )

    expect(dataset.columns.map((column) => column.label)).toEqual([
      'Name',
      'Column 2',
      'Email',
      'Column 4',
    ])
    expect(dataset.rows[0].values).toEqual(['Ada', 'UK', '', ''])
    expect(dataset.rows[1].values[0]).toBe('Hopper, Grace')
    expect(dataset.meta.warnings.map((warning) => warning.code)).toContain(
      'empty_headers',
    )
    expect(dataset.meta.warnings.map((warning) => warning.code)).toContain(
      'ragged_rows',
    )
    expect(dataset.meta.warnings.map((warning) => warning.code)).toContain(
      'extra_columns',
    )
  })

  it('escapes commas, quotes and newlines when exporting CSV', () => {
    const dataset = parseCsvText(
      'Name,Note\nAda,"Likes commas, quotes ""and"" newlines"',
      'quotes.csv',
      100,
    )
    const exported = datasetToCsv(dataset)
    const reparsed = parseCsvText(exported, 'quotes.csv', exported.length)

    expect(reparsed.rows[0].values[1]).toBe(
      'Likes commas, quotes "and" newlines',
    )
  })

  it('detects a semicolon delimiter even when the file ends with a newline', () => {
    const dataset = parseCsvText(
      'Name;Email;Country\nAda;ada@example.com;UK\nGrace;grace@example.com;US\n',
      'semicolon.csv',
      100,
    )

    expect(dataset.meta.delimiter).toBe(';')
    expect(dataset.columns.map((column) => column.label)).toEqual([
      'Name',
      'Email',
      'Country',
    ])
    expect(dataset.rows).toHaveLength(2)
    expect(dataset.meta.warnings).toHaveLength(0)
  })

  it('normalizes Windows and mixed line endings without changing cell values', () => {
    const dataset = parseCsvText(
      'Name,Email\r\nAda,ada@example.com\nGrace,grace@example.com\r\n',
      'windows.csv',
      100,
    )

    expect(dataset.rows.map((row) => row.values)).toEqual([
      ['Ada', 'ada@example.com'],
      ['Grace', 'grace@example.com'],
    ])
  })

  it('decodes UTF-16 CSV files exported by desktop Excel', () => {
    const source =
      '\uFEFFName,Email\nAda,ada@example.com\nGrace,grace@example.com'
    const encoded = Buffer.from(source, 'utf16le')
    const buffer = encoded.buffer.slice(
      encoded.byteOffset,
      encoded.byteOffset + encoded.byteLength,
    ) as ArrayBuffer
    const text = decodeCsvBuffer(buffer)
    const dataset = parseCsvText(text, 'unicode.csv', buffer.byteLength)

    expect(dataset.columns.map((column) => column.label)).toEqual([
      'Name',
      'Email',
    ])
    expect(dataset.rows).toHaveLength(2)
    expect(dataset.rows[1].values[0]).toBe('Grace')
  })

  it('rejects empty CSV input', () => {
    expect(() => parseCsvText('', 'empty.csv', 0)).toThrow('empty')
  })

  it('reports structural validation issues', () => {
    const dataset = parseCsvText(
      'Name,Email\n Ada ,ada@example.com\n,\nAda,ada@example.com\nAda,ada@example.com',
      'validation.csv',
      100,
    )
    const summary = validateDataset(dataset)

    expect(summary.errorCount + summary.warningCount).toBeGreaterThan(0)
    expect(summary.issues.map((issue) => issue.code)).toContain('duplicate_rows')
    expect(summary.issues.map((issue) => issue.code)).toContain('whitespace')
    expect(summary.issues.map((issue) => issue.code)).toContain('blank_rows')
  })
})

describe('XLSX processing', () => {
  function makeWorkbook(): ArrayBuffer {
    const workbook = XLSX.utils.book_new()
    const first = XLSX.utils.aoa_to_sheet([
      ['Product', 'SKU'],
      ['Desk', 'DSK-1'],
    ])
    const second = XLSX.utils.aoa_to_sheet([
      ['Product', 'SKU'],
      ['Desk', 'DSK-1'],
      ['Chair', 'CHR-1'],
      ['Desk', 'DSK-1'],
    ])
    XLSX.utils.book_append_sheet(workbook, first, 'Summary')
    XLSX.utils.book_append_sheet(workbook, second, 'Products')
    return XLSX.write(workbook, { type: 'array', bookType: 'xlsx' })
  }

  it('reads the requested worksheet and detects duplicate rows', () => {
    const buffer = makeWorkbook()
    const parsed = parseXlsxBuffer(
      buffer,
      'products.xlsx',
      buffer.byteLength,
      'Products',
    )

    expect(parsed.sheetNames).toEqual(['Summary', 'Products'])
    expect(parsed.dataset.sheetName).toBe('Products')
    expect(parsed.dataset.rows).toHaveLength(3)

    const analysis = analyzeDuplicates(parsed.dataset)
    expect(analysis.duplicateRowCount).toBe(1)
  })

  it('skips an empty first sheet when no sheet is requested', () => {
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.aoa_to_sheet([['']]),
      'Cover',
    )
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.aoa_to_sheet([
        ['Product', 'SKU'],
        ['Desk', 'DSK-1'],
      ]),
      'Products',
    )
    const buffer = XLSX.write(workbook, {
      type: 'array',
      bookType: 'xlsx',
    })
    const parsed = parseXlsxBuffer(buffer, 'catalog.xlsx', buffer.byteLength)

    expect(parsed.dataset.sheetName).toBe('Products')
    expect(parsed.dataset.rows).toHaveLength(1)
  })

  it('exports a workbook that can be selected and parsed again', () => {
    const buffer = makeWorkbook()
    const parsed = parseXlsxBuffer(
      buffer,
      'products.xlsx',
      buffer.byteLength,
      'Products',
    )
    const cleaned = removeDuplicateRows(
      parsed.dataset,
      analyzeDuplicates(parsed.dataset),
    )
    const exported = datasetToXlsx(cleaned)
    const reparsed = parseXlsxBuffer(
      exported,
      'products-cleaned.xlsx',
      exported.byteLength,
    )

    expect(reparsed.dataset.rows).toHaveLength(2)
    expect(reparsed.dataset.rows.map((row) => row.values)).toEqual(
      cleaned.rows.map((row) => row.values),
    )
  })
})

describe('CSV comparison', () => {
  it('finds rows only in each file and counts unchanged rows', () => {
    const first = parseCsvText(
      'Name,Email\nAda,ada@example.com\nGrace,grace@example.com',
      'first.csv',
      100,
    )
    const second = parseCsvText(
      'Name,Email\nAda,ada@example.com\nLinus,linus@example.com',
      'second.csv',
      100,
    )
    const result = compareDatasets(first, second)

    expect(result.unchangedCount).toBe(1)
    expect(result.onlyInFirst).toHaveLength(1)
    expect(result.onlyInFirst[0].values[0]).toBe('Grace')
    expect(result.onlyInSecond).toHaveLength(1)
    expect(result.onlyInSecond[0].values[0]).toBe('Linus')
    expect(result.sameColumns).toBe(true)
  })
})

describe('quick clean actions', () => {
  const messy = [
    ' Name , Email ',
    ' Ada Lovelace , ada@example.com ',
    ' , ',
    'Grace Hopper,grace@example.com',
    '',
  ].join('\n')

  it('trims headers and string cells without touching other values', () => {
    const dataset = parseCsvText(messy, 'messy.csv', messy.length)
    expect(countUntrimmedCells(dataset)).toBeGreaterThan(0)

    const trimmed = trimDatasetWhitespace(dataset)

    expect(trimmed.columns.map((column) => column.label)).toEqual([
      'Name',
      'Email',
    ])
    expect(trimmed.rows[0].values).toEqual(['Ada Lovelace', 'ada@example.com'])
    expect(trimmed.rows[1].values).toEqual(['', ''])
    expect(countUntrimmedCells(trimmed)).toBe(0)
    // original dataset untouched
    expect(dataset.rows[0].values[0]).toBe(' Ada Lovelace ')
  })

  it('removes only fully blank rows and keeps the original intact', () => {
    const dataset = parseCsvText(messy, 'messy.csv', messy.length)
    const blanks = countBlankRows(dataset)
    expect(blanks).toBeGreaterThan(0)

    const cleaned = removeBlankRows(dataset)

    expect(cleaned.rows).toHaveLength(dataset.rows.length - blanks)
    expect(countBlankRows(cleaned)).toBe(0)
    expect(cleaned.rows.map((row) => row.values)).toEqual([
      [' Ada Lovelace ', ' ada@example.com '],
      ['Grace Hopper', 'grace@example.com'],
    ])
    expect(dataset.rows.length).toBe(cleaned.rows.length + blanks)
  })
})
