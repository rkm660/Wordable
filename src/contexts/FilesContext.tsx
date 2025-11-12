import { createContext, useContext, useState, ReactNode } from 'react'

interface FileItem {
  id: string
  file: File
  uploadedAt: Date
}

interface FilesContextType {
  files: FileItem[]
  addFiles: (files: File[]) => void
  removeFile: (id: string) => void
}

const FilesContext = createContext<FilesContextType | undefined>(undefined)

export function FilesProvider({ children }: { children: ReactNode }) {
  const [files, setFiles] = useState<FileItem[]>([])

  const addFiles = (newFiles: File[]) => {
    const fileItems: FileItem[] = newFiles.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      file,
      uploadedAt: new Date(),
    }))
    setFiles((prev) => [...prev, ...fileItems])
  }

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((file) => file.id !== id))
  }

  return (
    <FilesContext.Provider value={{ files, addFiles, removeFile }}>
      {children}
    </FilesContext.Provider>
  )
}

export function useFiles() {
  const context = useContext(FilesContext)
  if (context === undefined) {
    throw new Error('useFiles must be used within a FilesProvider')
  }
  return context
}

