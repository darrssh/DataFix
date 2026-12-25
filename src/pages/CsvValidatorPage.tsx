import { SpreadsheetWorkbench } from '../components/spreadsheet/SpreadsheetWorkbench'
import { ToolPageShell } from '../components/tools/ToolPageShell'
import { usePendingFile } from '../context/PendingFileContext'
import { getTool } from '../data/tools'
import { usePageMeta } from '../lib/usePageMeta'

const tool = getTool('csv-validator')

export function CsvValidatorPage() {
  const { pendingFile, clearPendingFile } = usePendingFile()

  usePageMeta(
    'CSV Validator Online \u2014 Check CSV Headers, Rows & Data Free',
    'Validate CSV files free before import: check headers, blank rows, whitespace, ragged rows and duplicates with a clear report. Runs locally \u2014 no upload.',
  )

  return (
    <ToolPageShell tool={tool}>
      <SpreadsheetWorkbench
        formats={['csv']}
        mode="validate"
        initialFile={pendingFile}
        onInitialFileConsumed={clearPendingFile}
      />
    </ToolPageShell>
  )
}
