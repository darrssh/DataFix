import { useCallback } from 'react'
import type { ParseResult } from '../types/spreadsheet'
import type {
  ParseWorkerRequest,
  ParseWorkerResponse,
} from './worker-types'

interface PendingRequest {
  resolve: (result: ParseResult) => void
  reject: (error: Error) => void
}

let sharedWorker: Worker | null = null
let requestId = 0
const pendingRequests = new Map<number, PendingRequest>()

function getSharedWorker(): Worker {
  if (sharedWorker) return sharedWorker

  const worker = new Worker(
    new URL('../workers/spreadsheet.worker.ts', import.meta.url),
    { type: 'module' },
  )

  worker.onmessage = (event: MessageEvent<ParseWorkerResponse>) => {
    const response = event.data
    const pending = pendingRequests.get(response.id)
    if (!pending) return
    pendingRequests.delete(response.id)

    if (response.ok) {
      pending.resolve(response.result)
    } else {
      pending.reject(new Error(response.error))
    }
  }

  worker.onerror = () => {
    const error = new Error(
      'The local spreadsheet engine stopped unexpectedly. Reload the page and try again.',
    )
    pendingRequests.forEach((pending) => pending.reject(error))
    pendingRequests.clear()
    worker.terminate()
    sharedWorker = null
  }

  sharedWorker = worker
  return worker
}

export function parseSpreadsheet(
  file: File,
  sheetName?: string,
): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    try {
      const worker = getSharedWorker()
      const id = ++requestId
      pendingRequests.set(id, { resolve, reject })
      const request: ParseWorkerRequest = {
        id,
        action: 'parse',
        file,
        sheetName,
      }
      worker.postMessage(request)
    } catch {
      reject(
        new Error(
          'This browser could not start the local file processor. Try a recent version of Chrome, Edge, Firefox or Safari.',
        ),
      )
    }
  })
}

export function useSpreadsheetParser(): (
  file: File,
  sheetName?: string,
) => Promise<ParseResult> {
  return useCallback(
    (file: File, sheetName?: string) => parseSpreadsheet(file, sheetName),
    [],
  )
}
