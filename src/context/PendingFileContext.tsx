import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'

interface PendingFileContextValue {
  pendingFile: File | null
  queueFile: (file: File) => void
  clearPendingFile: () => void
}

const PendingFileContext = createContext<PendingFileContextValue | null>(null)

export function PendingFileProvider({ children }: { children: ReactNode }) {
  const [pendingFile, setPendingFile] = useState<File | null>(null)

  const queueFile = useCallback((file: File) => {
    setPendingFile(file)
  }, [])

  const clearPendingFile = useCallback(() => {
    setPendingFile(null)
  }, [])

  const value = useMemo(
    () => ({ pendingFile, queueFile, clearPendingFile }),
    [pendingFile, queueFile, clearPendingFile],
  )

  return (
    <PendingFileContext.Provider value={value}>
      {children}
    </PendingFileContext.Provider>
  )
}

export function usePendingFile(): PendingFileContextValue {
  const context = useContext(PendingFileContext)
  if (!context) {
    throw new Error('usePendingFile must be used inside PendingFileProvider')
  }
  return context
}
