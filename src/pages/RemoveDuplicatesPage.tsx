import { SpreadsheetWorkbench } from '../components/spreadsheet/SpreadsheetWorkbench'
import { ToolPageShell } from '../components/tools/ToolPageShell'
import { usePendingFile } from '../context/PendingFileContext'
import { getTool } from '../data/tools'
import { usePageMeta } from '../lib/usePageMeta'

const tool = getTool('remove-duplicates')

export function RemoveDuplicatesPage() {
  const { pendingFile, clearPendingFile } = usePendingFile()

  usePageMeta(
    'Remove Duplicates from CSV & Excel Online Free \u2014 No Upload',
    'Remove duplicate rows from CSV and Excel files free: review every duplicate set before confirming, then download the cleaned file. Processed 100% locally.',
  )

  return (
    <ToolPageShell tool={tool}>
      <SpreadsheetWorkbench
        formats={['csv', 'xlsx']}
        mode="duplicates"
        initialFile={pendingFile}
        onInitialFileConsumed={clearPendingFile}
      />
    </ToolPageShell>
  )
}
