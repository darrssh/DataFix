import { useId, useRef, useState } from 'react'
import type { DragEvent, KeyboardEvent } from 'react'
import { FilePlus2, FolderOpen, ShieldCheck, Upload } from 'lucide-react'
import type { FileKind } from '../../types/spreadsheet'
import { FILE_LIMITS, FILE_LABELS } from '../../types/spreadsheet'
import { acceptFor, validateSelectedFile } from '../../lib/files'
import { formatBytes, cn } from '../../lib/utils'
import { toolFromPath, trackEvent } from '../../lib/analytics'
import { Alert } from '../ui/Alert'

interface FileDropzoneProps {
  formats: FileKind[]
  onFile: (file: File) => void
  title?: string
  description?: string
  compact?: boolean
  disabled?: boolean
  showPrivacy?: boolean
}

export function FileDropzone({
  formats,
  onFile,
  title,
  description,
  compact = false,
  disabled = false,
  showPrivacy = true,
}: FileDropzoneProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const formatText = formats.map((format) => FILE_LABELS[format]).join(' or ')
  const article = /^[aeiou]/i.test(formatText) ? 'an' : 'a'
  const resolvedTitle =
    title ??
    (formats.length === 1
      ? `Drop your ${formatText} file here`
      : 'Drop a CSV or Excel file here')
  const browseText =
    description ??
    `or click to browse. ${formatText} files up to ${formatBytes(
      FILE_LIMITS.maxBytes,
    )}.`
  const visibleTitle = dragActive ? 'Release to preview your file' : resolvedTitle
  const accessibleName = `Upload ${article} ${formatText} file. ${visibleTitle} ${browseText} Choose file.${
    showPrivacy ? ' Processed locally. Never uploaded.' : ''
  }`

  const handleFile = (file: File | undefined) => {
    if (!file || disabled) return
    const validation = validateSelectedFile(file, formats)
    if (!validation.valid) {
      setError(validation.error ?? 'That file could not be opened.')
      return
    }
    setError(null)
    trackEvent('file_selected', {
      file_kind: file.name.split('.').pop()?.toLowerCase() ?? 'unknown',
      file_size_mb: Math.round((file.size / (1024 * 1024)) * 100) / 100,
      tool: toolFromPath(),
    })
    onFile(file)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    setDragActive(false)
    handleFile(event.dataTransfer.files?.[0])
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      inputRef.current?.click()
    }
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={accessibleName}
        aria-disabled={disabled}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={handleKeyDown}
        onDragEnter={(event) => {
          event.preventDefault()
          if (!disabled) setDragActive(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          if (!disabled) setDragActive(true)
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setDragActive(false)
          }
        }}
        onDrop={handleDrop}
        className={cn(
          'group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-600/15',
          compact ? 'min-h-[220px] px-5 py-7' : 'min-h-[300px] px-6 py-10',
          dragActive
            ? 'border-blue-500 bg-blue-50/80'
            : 'border-slate-300 bg-slate-50/60 hover:border-blue-400 hover:bg-blue-50/40',
          disabled && 'pointer-events-none opacity-60',
        )}
      >
        <label htmlFor={inputId} className="sr-only">
          Upload {article} {formatText} file
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={acceptFor(formats)}
          className="sr-only"
          tabIndex={-1}
          disabled={disabled}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => {
            handleFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />

        <span
          className={cn(
            'flex items-center justify-center rounded-2xl border border-slate-200 bg-white text-blue-600 shadow-sm transition-colors group-hover:border-blue-200 group-hover:text-blue-700',
            compact ? 'size-12' : 'size-14',
          )}
        >
          {dragActive ? (
            <FilePlus2
              className={compact ? 'size-5' : 'size-6'}
              aria-hidden="true"
            />
          ) : (
            <Upload
              className={compact ? 'size-5' : 'size-6'}
              aria-hidden="true"
            />
          )}
        </span>

        <p
          className={cn(
            'font-semibold tracking-tight text-slate-950',
            compact ? 'mt-4 text-base' : 'mt-5 text-lg',
          )}
        >
          {visibleTitle}
        </p>
        <p className="mt-1.5 max-w-md text-sm leading-6 text-slate-600">
          {browseText}
        </p>

        <span className="mt-5 inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-700 shadow-sm">
          <FolderOpen className="size-4" aria-hidden="true" />
          Choose file
        </span>

        {showPrivacy ? (
          <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <ShieldCheck
              className="size-3.5 text-emerald-600"
              aria-hidden="true"
            />
            Processed locally. Never uploaded.
          </span>
        ) : null}
      </div>

      {error ? (
        <Alert tone="error" className="mt-3">
          {error}
        </Alert>
      ) : null}
    </div>
  )
}
