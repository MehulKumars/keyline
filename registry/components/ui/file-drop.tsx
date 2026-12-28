'use client'

import { FileIcon, UploadSimpleIcon, XIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export function formatBytes(bytes: number) {
  if (bytes < 1000) return `${bytes} B`
  if (bytes < 1_000_000) return `${Math.round(bytes / 1000)} KB`
  return `${Number((bytes / 1_000_000).toFixed(1))} MB`
}

export interface FileRejection {
  file: File
  reason: string
}

interface Rules {
  /** As on a file input: ".pdf,image/*". */
  accept?: string
  /** Largest size of one file, in bytes. */
  maxSize?: number
  /** How many files one pick may bring. */
  maxFiles?: number
}

/** Sorts picked files into those that fit the rules and those that do not, with the reason in words. */
export function checkFiles(files: readonly File[], { accept, maxSize, maxFiles }: Rules) {
  const kinds = accept
    ?.split(',')
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean)
  const accepted: File[] = []
  const rejected: FileRejection[] = []
  for (const file of files) {
    const fits =
      !kinds?.length ||
      kinds.some((k) =>
        k.startsWith('.')
          ? file.name.toLowerCase().endsWith(k)
          : k === '*/*' || (k.endsWith('/*') ? file.type.startsWith(k.slice(0, -1)) : file.type === k),
      )
    if (!fits) rejected.push({ file, reason: `This type is not accepted. Use ${accept}.` })
    else if (maxSize && file.size > maxSize)
      rejected.push({
        file,
        reason: `It is ${formatBytes(file.size)}. The limit is ${formatBytes(maxSize)}.`,
      })
    else if (maxFiles && accepted.length >= maxFiles)
      rejected.push({ file, reason: `Only ${maxFiles} ${maxFiles === 1 ? 'file' : 'files'} at a time.` })
    else accepted.push(file)
  }
  return { accepted, rejected }
}

export type FileDropProps = Rules & {
  onFiles: (files: File[]) => void
  multiple?: boolean
  disabled?: boolean
  /** The main words in the box. */
  label?: ReactNode
  /** The rules in words, such as "PDF up to 5 MB". */
  hint?: ReactNode
  className?: string
}

/** A box to drop files on, or click to choose them. Files that break a rule are listed with why. */
export function FileDrop({
  onFiles,
  accept,
  maxSize,
  maxFiles,
  multiple = true,
  disabled,
  label = 'Drop files here or choose them',
  hint,
  className,
}: FileDropProps) {
  const [over, setOver] = useState(false)
  const [rejected, setRejected] = useState<FileRejection[]>([])

  const take = (list: FileList | null) => {
    if (!list?.length || disabled) return
    const result = checkFiles([...list], { accept, maxSize, maxFiles: multiple ? maxFiles : 1 })
    setRejected(result.rejected)
    if (result.accepted.length) onFiles(result.accepted)
  }

  return (
    <div data-slot="file-drop" className={cn('grid w-full min-w-0 gap-2', className)}>
      <label
        data-over={over || undefined}
        data-disabled={disabled || undefined}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(!disabled)
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          take(e.dataTransfer.files)
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-input border-dashed bg-background px-4 py-7 text-center text-sm',
          'transition-[border-color,background-color] duration-quick hover:border-muted-foreground hover:bg-sunken',
          'has-focus-visible:outline-2 has-focus-visible:outline-ring has-focus-visible:outline-offset-2',
          'data-over:border-active data-over:border-solid data-over:bg-brand-soft',
          'data-disabled:cursor-not-allowed data-disabled:opacity-45',
        )}
      >
        <UploadSimpleIcon aria-hidden="true" className="mb-1 size-5 text-muted-foreground" />
        <span className="font-medium">{label}</span>
        {hint && <span className="text-muted-foreground text-xs">{hint}</span>}
        <input
          type="file"
          className="sr-only"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            take(e.currentTarget.files)
            e.currentTarget.value = ''
          }}
        />
      </label>
      {rejected.length > 0 && (
        <ul role="alert" className="grid gap-1 text-destructive-text text-xs">
          {rejected.map(({ file, reason }) => (
            <li key={`${file.name}-${file.size}`} className="break-words">
              <span className="font-medium">{file.name}</span> was not added. {reason}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export interface FileListItem {
  id: string
  name: string
  size: number
  /** 0 to 100 while uploading. Leave out once it is done. */
  progress?: number
  /** Why the upload failed. */
  error?: string
}

/** The files that were picked, with upload progress and a way to remove each. */
export function FileList({
  files,
  onRemove,
  className,
}: {
  files: readonly FileListItem[]
  onRemove?: (id: string) => void
  className?: string
}) {
  if (!files.length) return null
  return (
    <ul
      data-slot="file-list"
      tabIndex={-1}
      aria-label="Files"
      className={cn('grid w-full min-w-0 divide-y divide-border outline-none', className)}
    >
      {files.map((file) => (
        <li key={file.id} className="flex items-center gap-3 py-2 text-sm">
          <FileIcon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
          <div className="grid min-w-0 flex-1 gap-1">
            <span className="truncate font-medium" title={file.name}>
              {file.name}
            </span>
            {file.error ? (
              <span className="text-destructive-text text-xs">{file.error}</span>
            ) : file.progress !== undefined ? (
              <span className="flex items-center gap-2">
                <span
                  role="progressbar"
                  aria-label={`Uploading ${file.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(file.progress)}
                  className="rtl:-scale-x-100 h-1 flex-1 overflow-hidden rounded-full bg-secondary-hover"
                >
                  <span
                    className="block h-full bg-active transition-[translate] duration-base ease-out"
                    style={{ translate: `${file.progress - 100}%` }}
                  />
                </span>
                <span className="w-9 text-right text-muted-foreground text-xs tabular-nums">
                  {Math.round(file.progress)}%
                </span>
              </span>
            ) : (
              <span className="text-muted-foreground text-xs">{formatBytes(file.size)}</span>
            )}
          </div>
          {onRemove && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${file.name}`}
              onClick={(event) => {
                // The pressed button goes with its file.
                event.currentTarget.closest('ul')?.focus()
                onRemove(file.id)
              }}
            >
              <XIcon />
            </Button>
          )}
        </li>
      ))}
    </ul>
  )
}
