'use client'

import { type ReactElement, useId, useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { formatBytes } from '@/components/ui/file-drop'
import { RadioCard, RadioGroup } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'

export interface ExportScope {
  value: string
  /** "The 3 you selected", "What the filter shows", "Everything". */
  label: string
  rows: number
}

export interface ExportColumn {
  key: string
  label: string
  /** About how many characters one value takes. Used to guess the size. */
  width?: number
  /** Personal or secret. Starts unticked and says so. */
  sensitive?: string
}

export interface ExportFormat {
  value: string
  label: string
  /** Which program opens it. */
  about: string
  /** Size compared with plain CSV: 1 for CSV, about 2.5 for JSON. */
  weight?: number
}

export interface ExportChoice {
  scope: string
  format: string
  columns: string[]
}

/** The size of the file, and whether to wait for it or send it by email. */
export function exportPlan(
  rows: number,
  columns: readonly ExportColumn[],
  { weight = 1, most = 50_000 }: { weight?: number; most?: number } = {},
) {
  const line = columns.reduce((sum, c) => sum + (c.width ?? 12) + 1, 0)
  return { bytes: Math.round((rows + 1) * line * weight), later: rows > most }
}

export interface ExportDialogProps {
  /** One and many of what a row is. */
  noun: [one: string, many: string]
  /** Narrowest first. The first one that has rows is chosen. */
  scopes: ExportScope[]
  columns: ExportColumn[]
  formats: ExportFormat[]
  /** Where a large file is sent. */
  email: string
  /** From how many rows on the file comes by email. */
  most?: number
  /** Return a sentence to show it as a problem. */
  onExport: (choice: ExportChoice) => Promise<string | undefined>
  trigger?: ReactElement
  defaultOpen?: boolean
}

/** Which rows, which columns and which kind of file, with the size before you press. */
export function ExportDialog({
  noun,
  scopes,
  columns,
  formats,
  email,
  most,
  onExport,
  trigger = <Button variant="outline">Export</Button>,
  defaultOpen = false,
}: ExportDialogProps) {
  const id = useId()
  const [open, setOpen] = useState(defaultOpen)
  const [scope, setScope] = useState((scopes.find((s) => s.rows > 0) ?? scopes[0])?.value ?? '')
  const [format, setFormat] = useState(formats[0]?.value ?? '')
  const [picked, setPicked] = useState(columns.filter((c) => !c.sensitive).map((c) => c.key))
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  const rows = scopes.find((s) => s.value === scope)?.rows ?? 0
  const kind = formats.find((f) => f.value === format)
  const chosen = columns.filter((c) => picked.includes(c.key))
  const { bytes, later } = exportPlan(rows, chosen, { weight: kind?.weight, most })
  const count = `${rows.toLocaleString('en')} ${rows === 1 ? noun[0] : noun[1]}`

  return (
    <Dialog open={open} onOpenChange={(next) => !busy && setOpen(next)}>
      <DialogTrigger render={trigger} />
      <DialogContent data-slot="export-dialog" className="max-w-lg grid-cols-[minmax(0,1fr)]">
        <DialogHeader>
          <DialogTitle>Export {noun[1]}</DialogTitle>
          <DialogDescription aria-live="polite">
            {!chosen.length || !rows
              ? 'Nothing to export yet.'
              : later
                ? `${count}, about ${formatBytes(bytes)}. That takes a few minutes, so we send a link to ${email}.`
                : `${count}, about ${formatBytes(bytes)}.`}
          </DialogDescription>
        </DialogHeader>
        <form
          className="contents"
          onSubmit={async (event) => {
            event.preventDefault()
            if (busy) return
            setBusy(true)
            setProblem('')
            try {
              const answer = await onExport({ scope, format, columns: chosen.map((c) => c.key) })
              setProblem(answer ?? '')
              if (!answer) setOpen(false)
            } catch {
              setProblem('The file was not made. Check your connection and try again.')
            }
            setBusy(false)
          }}
        >
          <RadioGroup
            aria-label={`Which ${noun[1]}`}
            className="gap-2"
            value={scope}
            onValueChange={(next) => setScope(next as string)}
          >
            {scopes.map((s) => (
              <RadioCard
                key={s.value}
                value={s.value}
                title={s.label}
                aside={s.rows.toLocaleString('en')}
                disabled={s.rows === 0}
                className="py-2.5"
              />
            ))}
          </RadioGroup>

          <fieldset aria-labelledby={id}>
            <div className="flex items-center justify-between pb-2">
              <span id={id} className="font-medium text-sm">
                Columns
              </span>
              <Button
                variant="link"
                size="sm"
                onClick={() => setPicked(chosen.length === columns.length ? [] : columns.map((c) => c.key))}
              >
                {chosen.length === columns.length ? 'Clear all' : 'Choose all'}
              </Button>
            </div>
            <ul className="grid max-h-52 grid-cols-1 gap-x-6 gap-y-2.5 overflow-y-auto sm:grid-cols-2">
              {columns.map((c) => (
                <li key={c.key}>
                  {/* biome-ignore lint/a11y/noLabelWithoutControl: the checkbox inside is the control */}
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                    <Checkbox
                      className="mt-px"
                      checked={picked.includes(c.key)}
                      onCheckedChange={(on) =>
                        setPicked((now) => (on ? [...now, c.key] : now.filter((k) => k !== c.key)))
                      }
                    />
                    <span className="grid">
                      {c.label}
                      {c.sensitive && <span className="text-warning-text text-xs">{c.sensitive}</span>}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>

          <Field>
            <FieldLabel>Kind of file</FieldLabel>
            <Select items={formats} value={format} onValueChange={(next) => setFormat(next as string)}>
              <SelectTrigger />
              <SelectContent>
                {formats.map((f) => (
                  <SelectItem key={f.value} value={f.value}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {kind && <FieldDescription>{kind.about}</FieldDescription>}
          </Field>

          {problem && (
            <Alert variant="destructive" role="alert">
              {problem}
            </Alert>
          )}
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" disabled={busy} />}>Cancel</DialogClose>
            <Button type="submit" loading={busy} disabled={!chosen.length || !rows}>
              {later ? 'Send me the file' : 'Download'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
