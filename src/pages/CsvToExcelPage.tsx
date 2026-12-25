import { CheckCircle2 } from 'lucide-react'
import { SpreadsheetWorkbench } from '../components/spreadsheet/SpreadsheetWorkbench'
import { ToolPageShell } from '../components/tools/ToolPageShell'
import { usePendingFile } from '../context/PendingFileContext'
import { getTool } from '../data/tools'
import { usePageMeta } from '../lib/usePageMeta'

const tool = getTool('csv-to-excel')

export function CsvToExcelPage() {
  const { pendingFile, clearPendingFile } = usePendingFile()

  usePageMeta(
    'CSV to Excel Converter Online \u2014 Convert CSV to XLSX Free',
    'Convert CSV to Excel free in your browser: preview the parsed data first, then download a clean, properly formatted XLSX file. No upload, no sign-up.',
  )

  return (
    <ToolPageShell
      tool={tool}
      aside={
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
            What gets converted
          </p>
          <ul className="mt-3 space-y-2.5 text-xs leading-5 text-slate-600">
            {[
              'Every parsed data row and column',
              'The detected delimiter is handled automatically',
              'Header names become the first Excel row',
              'The workbook uses your original sheet or file name',
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <CheckCircle2
                  className="mt-0.5 size-3.5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <SpreadsheetWorkbench
        formats={['csv']}
        mode="convert"
        initialFile={pendingFile}
        onInitialFileConsumed={clearPendingFile}
      />
    </ToolPageShell>
  )
}
