import type {
  ParseWorkerRequest,
  ParseWorkerResponse,
} from '../lib/worker-types'
import { inferFileKind } from '../lib/files'
import {
  analyzeParsedDataset,
  decodeCsvBuffer,
  parseCsvText,
  parseXlsxBuffer,
} from '../lib/spreadsheet'

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<ParseWorkerRequest>) => void) | null
  postMessage: (message: ParseWorkerResponse) => void
}

workerScope.onmessage = async (event: MessageEvent<ParseWorkerRequest>) => {
  const { id, action, file, sheetName } = event.data

  if (action !== 'parse') {
    workerScope.postMessage({
      id,
      ok: false,
      error: 'Unsupported processing request.',
    })
    return
  }

  try {
    const kind = inferFileKind(file)

    if (kind === 'csv') {
      const text = decodeCsvBuffer(await file.arrayBuffer())
      const dataset = parseCsvText(text, file.name, file.size)
      workerScope.postMessage({
        id,
        ok: true,
        result: analyzeParsedDataset(dataset),
      })
      return
    }

    if (kind === 'xlsx') {
      const buffer = await file.arrayBuffer()
      const parsed = parseXlsxBuffer(
        buffer,
        file.name,
        file.size,
        sheetName,
      )
      workerScope.postMessage({
        id,
        ok: true,
        result: analyzeParsedDataset(parsed.dataset),
      })
      return
    }

    throw new Error(
      'That file type is not supported. Choose a .csv or .xlsx file.',
    )
  } catch (error) {
    workerScope.postMessage({
      id,
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : 'Something went wrong while reading that file.',
    })
  }
}
