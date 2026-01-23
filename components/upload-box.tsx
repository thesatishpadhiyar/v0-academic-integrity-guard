"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, File, X, FileText, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

interface UploadBoxProps {
  onFileUpload: (file: File) => void
  isUploading: boolean
  uploadProgress: number
  disabled?: boolean
}

export function UploadBox({ onFileUpload, isUploading, uploadProgress, disabled = false }: UploadBoxProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: Array<{ file: File; errors: Array<{ message: string }> }>) => {
    setError(null)
    
    if (rejectedFiles.length > 0) {
      const rejection = rejectedFiles[0]
      if (rejection.errors[0]?.message) {
        setError(rejection.errors[0].message)
      } else {
        setError("Invalid file type. Please upload a PDF or TXT file.")
      }
      return
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0]
      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB")
        return
      }
      setSelectedFile(file)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt']
    },
    maxFiles: 1,
    disabled: isUploading || disabled
  })

  const handleUpload = () => {
    if (selectedFile) {
      onFileUpload(selectedFile)
    }
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setError(null)
  }

  const getFileIcon = (file: File) => {
    if (file.type === 'application/pdf') {
      return <File className="h-8 w-8 text-destructive" />
    }
    return <FileText className="h-8 w-8 text-primary" />
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="w-full space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-all duration-300 cursor-pointer min-h-[200px]",
          isDragActive
            ? "border-primary bg-primary/5 scale-[1.02]"
            : "border-border hover:border-primary/50 hover:bg-muted/50",
          (isUploading || disabled) && "pointer-events-none opacity-60 cursor-not-allowed",
          error && "border-destructive/50"
        )}
      >
        <input {...getInputProps()} aria-label="File upload input" />
        
        <div className={cn(
          "flex flex-col items-center gap-4 text-center transition-all duration-300",
          isDragActive && "scale-105"
        )}>
          <div className={cn(
            "rounded-full p-4 transition-colors duration-300",
            isDragActive ? "bg-primary/10" : "bg-muted"
          )}>
            <Upload className={cn(
              "h-10 w-10 transition-colors duration-300",
              isDragActive ? "text-primary" : "text-muted-foreground"
            )} />
          </div>
          
          <div className="space-y-2">
            <p className="text-lg font-semibold font-serif text-foreground">
              {isDragActive ? "Drop your file here" : "Drag & drop your essay"}
            </p>
            <p className="text-sm text-muted-foreground">
              or <span className="text-primary font-medium">browse</span> to choose a file
            </p>
            <p className="text-xs text-muted-foreground">
              Supports PDF and TXT files up to 10MB
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {selectedFile && !isUploading && (
        <div className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            {getFileIcon(selectedFile)}
            <div>
              <p className="font-medium text-foreground truncate max-w-[200px] md:max-w-[300px]">
                {selectedFile.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRemoveFile}
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </Button>
            <Button onClick={handleUpload} className="font-medium">
              Analyze
            </Button>
          </div>
        </div>
      )}

      {isUploading && (
        <div className="space-y-3 rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {selectedFile && getFileIcon(selectedFile)}
              <div>
                <p className="font-medium text-foreground">
                  {selectedFile?.name || "Uploading..."}
                </p>
                <p className="text-sm text-muted-foreground">
                  Analyzing your essay...
                </p>
              </div>
            </div>
            <span className="text-sm font-medium text-primary">
              {uploadProgress}%
            </span>
          </div>
          <Progress value={uploadProgress} className="h-2" />
        </div>
      )}
    </div>
  )
}
