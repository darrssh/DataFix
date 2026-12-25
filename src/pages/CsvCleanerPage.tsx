import { SpreadsheetWorkbench } from '../components/spreadsheet/SpreadsheetWorkbench'
import { ToolPageShell } from '../components/tools/ToolPageShell'
import { usePendingFile } from '../context/PendingFileContext'
import { getTool } from '../data/tools'
import { usePageMeta } from '../lib/usePageMeta'

const tool = getTool('csv-cleaner')

export function CsvCleanerPage() {
  const { pendingFile, clearPendingFile } = usePendingFile()

  usePageMeta(
    'CSV Cleaner Online \u2014 Remove Duplicates & Clean CSV Files Free',
    'Clean CSV files free in your browser: preview every row, find and remove duplicate records, then download a clean CSV or XLSX. No upload, no account needed.',
  )

  return (
    <ToolPageShell tool={tool}>
      <SpreadsheetWorkbench
        formats={['csv']}
        mode="clean"
        initialFile={pendingFile}
        onInitialFileConsumed={clearPendingFile}
      />
    </ToolPageShell>
  )
}
