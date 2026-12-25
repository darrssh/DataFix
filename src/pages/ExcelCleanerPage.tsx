import { SpreadsheetWorkbench } from '../components/spreadsheet/SpreadsheetWorkbench'
import { ToolPageShell } from '../components/tools/ToolPageShell'
import { usePendingFile } from '../context/PendingFileContext'
import { getTool } from '../data/tools'
import { usePageMeta } from '../lib/usePageMeta'

const tool = getTool('excel-cleaner')

export function ExcelCleanerPage() {
  const { pendingFile, clearPendingFile } = usePendingFile()

  usePageMeta(
    'Excel Cleaner Online \u2014 Clean XLSX & Remove Duplicates Free',
    'Clean Excel files free in your browser: pick a worksheet, preview rows, remove duplicates and download clean XLSX or CSV. Your file is never uploaded.',
  )

  return (
    <ToolPageShell tool={tool}>
      <SpreadsheetWorkbench
        formats={['xlsx']}
        mode="clean"
        initialFile={pendingFile}
        onInitialFileConsumed={clearPendingFile}
      />
    </ToolPageShell>
  )
}
