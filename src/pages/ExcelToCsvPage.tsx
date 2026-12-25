import { SpreadsheetWorkbench } from '../components/spreadsheet/SpreadsheetWorkbench'
import { ToolPageShell } from '../components/tools/ToolPageShell'
import { usePendingFile } from '../context/PendingFileContext'
import { getTool } from '../data/tools'
import { usePageMeta } from '../lib/usePageMeta'

const tool = getTool('excel-to-csv')

export function ExcelToCsvPage() {
  const { pendingFile, clearPendingFile } = usePendingFile()

  usePageMeta(
    'Excel to CSV Converter Online \u2014 Convert XLSX to CSV Free',
    'Convert Excel to CSV free in your browser: choose a worksheet, preview the data, remove duplicates and download a clean CSV. No upload, no Excel needed.',
  )

  return (
    <ToolPageShell tool={tool}>
      <SpreadsheetWorkbench
        formats={['xlsx']}
        mode="convert"
        initialFile={pendingFile}
        onInitialFileConsumed={clearPendingFile}
      />
    </ToolPageShell>
  )
}
