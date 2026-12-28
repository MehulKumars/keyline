import { useState } from 'react'
import { FileDrop, FileList, type FileListItem } from '@/components/ui/file-drop'

/** Receipts for an expense claim, with one still uploading and one that failed. */
export function Receipts() {
  const [files, setFiles] = useState<FileListItem[]>([
    { id: 'a', name: 'train-ticket-pune-mumbai.pdf', size: 184_000 },
    {
      id: 'b',
      name: 'hotel-invoice-with-a-very-long-name-from-the-booking-desk-january.pdf',
      size: 2_300_000,
      progress: 62,
    },
    {
      id: 'c',
      name: 'taxi.jpg',
      size: 940_000,
      error: 'The connection dropped. Remove it and add it again.',
    },
  ])
  return (
    <div className="grid max-w-md gap-2">
      <FileDrop
        accept=".pdf,.jpg,.png"
        maxSize={5_000_000}
        hint="PDF, JPG or PNG, up to 5 MB each"
        onFiles={(picked) =>
          setFiles((now) => [
            ...now,
            ...picked.map((f) => ({ id: crypto.randomUUID(), name: f.name, size: f.size })),
          ])
        }
      />
      <FileList files={files} onRemove={(id) => setFiles((now) => now.filter((f) => f.id !== id))} />
    </div>
  )
}

export function Disabled() {
  return (
    <FileDrop disabled onFiles={() => {}} label="Uploads are closed for this claim" className="max-w-md" />
  )
}
