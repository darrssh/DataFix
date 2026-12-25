import { describe, expect, it } from 'vitest'
import {
  acceptFor,
  fileFormatLabel,
  inferFileKind,
  validateSelectedFile,
} from '../src/lib/files'
import { FILE_LIMITS } from '../src/types/spreadsheet'

describe('file validation', () => {
  it('accepts supported files within the size limit', () => {
    const file = new File(['Name,Email\nAda,ada@example.com'], 'customers.csv', {
      type: 'text/csv',
    })

    expect(inferFileKind(file)).toBe('csv')
    expect(fileFormatLabel(file.name)).toBe('CSV')
    expect(validateSelectedFile(file, ['csv']).valid).toBe(true)
  })

  it('rejects unsupported extensions and formats outside the tool allow-list', () => {
    const textFile = new File(['hello'], 'notes.txt', { type: 'text/plain' })
    const workbook = new File(['xlsx'], 'orders.xlsx')

    expect(validateSelectedFile(textFile, ['csv']).error).toContain(
      'file type is not supported',
    )
    expect(validateSelectedFile(workbook, ['csv']).error).toContain(
      'XLSX files are not accepted here',
    )
  })

  it('rejects empty and oversized files', () => {
    const empty = new File([], 'empty.csv', { type: 'text/csv' })
    const oversized = new File(
      [new Uint8Array(FILE_LIMITS.maxBytes + 1)],
      'huge.csv',
      { type: 'text/csv' },
    )

    expect(validateSelectedFile(empty, ['csv']).error).toContain('empty')
    expect(validateSelectedFile(oversized, ['csv']).error).toContain('limit')
  })

  it('builds accept attributes for one or both formats', () => {
    expect(acceptFor(['csv'])).toBe('.csv,text/csv,application/csv')
    expect(acceptFor(['csv', 'xlsx'])).toContain(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    )
  })
})
