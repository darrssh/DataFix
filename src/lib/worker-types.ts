import type { ParseResult } from '../types/spreadsheet'

export interface ParseWorkerRequest {
  id: number
  action: 'parse'
  file: File
  sheetName?: string
}

export type ParseWorkerResponse =
  | {
      id: number
      ok: true
      result: ParseResult
    }
  | {
      id: number
      ok: false
      error: string
    }
