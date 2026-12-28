'use client'

import { ArrowCounterClockwiseIcon, CheckCircleIcon, DownloadSimpleIcon } from '@phosphor-icons/react'
import { type ReactNode, useMemo, useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { FileDrop } from '@/components/ui/file-drop'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Stepper } from '@/components/ui/stepper'
import { cn } from '@/lib/cn'
import { type Csv, downloadText, parseCsv, toCsv } from '@/lib/csv'

export interface ImportField {
  key: string
  label: string
  required?: boolean
  /** Other names this column goes by in files people bring. */
  aliases?: string[]
  /** Return a sentence that says how to fix the value. */
  check?: (value: string) => string | undefined
}

/** Field key to column index. `null` means the file does not have it. */
export type ColumnMap = Record<string, number | null>

export interface ImportRow {
  /** Line in the file, counted the way a spreadsheet does: the header is 1. */
  line: number
  values: Record<string, string>
}

export interface SkippedRow extends ImportRow {
  reason: string
}

const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')

/** Same name first, then a name inside the other. Each column is used once. */
export function guessColumns(headers: readonly string[], fields: readonly ImportField[]): ColumnMap {
  const names = headers.map(plain)
  const used = new Set<number>()
  const map: ColumnMap = Object.fromEntries(fields.map((f) => [f.key, null]))
  const tests = [
    (name: string, word: string) => name === word,
    (name: string, word: string) =>
      word.length > 3 && name.length > 3 && (name.includes(word) || word.includes(name)),
  ]
  for (const test of tests)
    for (const field of fields) {
      if (map[field.key] !== null) continue
      const words = [field.key, field.label, ...(field.aliases ?? [])].map(plain)
      const found = names.findIndex(
        (name, i) => name && !used.has(i) && words.some((word) => test(name, word)),
      )
      if (found < 0) continue
      used.add(found)
      map[field.key] = found
    }
  return map
}

export function readRows({ rows }: Csv, map: ColumnMap): ImportRow[] {
  return rows.map((row, i) => ({
    line: i + 2,
    values: Object.fromEntries(
      Object.entries(map).map(([key, column]) => [key, column === null ? '' : (row[column] ?? '')]),
    ),
  }))
}

/** What is wrong with one row, by field key. Empty when it can go in. */
export function checkRow(values: Record<string, string>, fields: readonly ImportField[]) {
  const problems: Record<string, string> = {}
  for (const field of fields) {
    const value = values[field.key]?.trim() ?? ''
    const problem = value ? field.check?.(value) : field.required ? `${field.label} is missing.` : undefined
    if (problem) problems[field.key] = problem
  }
  return problems
}

/** Splits rows into those that go in and those that stay out, each with the reason. */
export function sortRows(
  rows: readonly ImportRow[],
  fields: readonly ImportField[],
  leftOut: ReadonlySet<number>,
) {
  const ready: ImportRow[] = []
  const skipped: SkippedRow[] = []
  for (const row of rows) {
    const problems = Object.values(checkRow(row.values, fields))
    if (leftOut.has(row.line)) skipped.push({ ...row, reason: 'You left it out.' })
    else if (problems.length) skipped.push({ ...row, reason: problems.join(' ') })
    else ready.push(row)
  }
  return { ready, skipped }
}

export interface ImportWizardProps {
  fields: ImportField[]
  /** One and many of what a row is, such as ["guest", "guests"]. */
  noun: [one: string, many: string]
  /** Send the rows. Return the ones the server refused, each with a reason. */
  onImport: (rows: ImportRow[]) => Promise<SkippedRow[] | undefined>
  /** Where to go when it is done, such as a link to the list. */
  after?: ReactNode
  title?: string
  /** Starts with a file already chosen. */
  defaultFile?: { name: string; text: string }
  defaultStep?: 'columns' | 'rows'
  className?: string
}

const STEPS = [{ title: 'File' }, { title: 'Columns' }, { title: 'Rows' }, { title: 'Result' }]

/** A file becomes rows in four steps. Bad rows are fixed here, not in the spreadsheet. */
export function ImportWizard({
  fields,
  noun,
  onImport,
  after,
  title = `Import ${noun[1]}`,
  defaultFile,
  defaultStep = 'columns',
  className,
}: ImportWizardProps) {
  const [file, setFile] = useState(
    () => defaultFile && { name: defaultFile.name, csv: parseCsv(defaultFile.text) },
  )
  const [map, setMap] = useState<ColumnMap>(() => guessColumns(file?.csv.headers ?? [], fields))
  const [step, setStep] = useState(() => (file ? (defaultStep === 'rows' ? 2 : 1) : 0))
  const [rows, setRows] = useState<ImportRow[]>(() => (file ? readRows(file.csv, map) : []))
  /** The rows that had a problem when the step opened. They stay in view once fixed, so nothing jumps. */
  const [shown, setShown] = useState<number[]>(() => badLines(rows, fields))
  const [leftOut, setLeftOut] = useState<ReadonlySet<number>>(new Set())
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ added: number; skipped: SkippedRow[] }>()

  const { ready, skipped } = useMemo(() => sortRows(rows, fields, leftOut), [rows, fields, leftOut])
  const count = (n: number) => `${n.toLocaleString('en')} ${n === 1 ? noun[0] : noun[1]}`
  const missing = fields.filter((f) => f.required && map[f.key] === null)
  const unused = file?.csv.headers.filter((_, i) => !Object.values(map).includes(i)) ?? []

  async function open(picked: File) {
    setProblem('')
    const csv = parseCsv(await picked.text())
    if (!csv.rows.length)
      return setProblem(`${picked.name} has no rows under its first line. Check that it is the right file.`)
    setFile({ name: picked.name, csv })
    setMap(guessColumns(csv.headers, fields))
    setStep(1)
  }

  function toRows() {
    if (!file) return
    const next = readRows(file.csv, map)
    setRows(next)
    setShown(badLines(next, fields))
    setLeftOut(new Set())
    setStep(2)
  }

  async function send() {
    setBusy(true)
    setProblem('')
    try {
      const refused = (await onImport(ready)) ?? []
      setResult({
        added: ready.length - refused.length,
        skipped: [...skipped, ...refused].sort((a, b) => a.line - b.line),
      })
      setStep(3)
    } catch {
      setProblem('Nothing was imported, because the connection failed. Your fixes are still here. Try again.')
    }
    setBusy(false)
  }

  function restart() {
    setFile(undefined)
    setResult(undefined)
    setProblem('')
    setStep(0)
  }

  return (
    <section
      data-slot="import-wizard"
      aria-label={title}
      className={cn('@container w-full min-w-0', className)}
    >
      <h2 className="pb-5 font-semibold text-lg">{title}</h2>
      <div className="hidden pb-8 @lg:block">
        <Stepper steps={STEPS} current={result ? STEPS.length : step} />
      </div>
      <p className="pb-4 text-muted-foreground text-sm @lg:hidden">
        Step {step + 1} of {STEPS.length}: {STEPS[step]?.title}
      </p>
      {problem && (
        <Alert variant="destructive" role="alert" className="mb-5">
          {problem}
        </Alert>
      )}

      {step === 0 && (
        <div className="grid gap-4">
          <FileDrop
            accept=".csv,.tsv,.txt"
            maxSize={20_000_000}
            multiple={false}
            onFiles={([picked]) => picked && open(picked)}
            label="Drop a CSV file here or choose it"
            hint="Up to 20 MB, with column names in the first line"
          />
          <p className="text-muted-foreground text-sm">
            Needed:{' '}
            {fields
              .filter((f) => f.required)
              .map((f) => f.label.toLowerCase())
              .join(', ')}
            .{' '}
            <Button
              variant="link"
              className="inline h-auto whitespace-normal text-left font-normal"
              onClick={() =>
                downloadText(
                  `${noun[1]}.csv`,
                  toCsv(
                    fields.map((f) => f.label),
                    [],
                  ),
                  'text/csv',
                )
              }
            >
              Download an empty file with the right columns
            </Button>
          </p>
        </div>
      )}

      {step === 1 && file && (
        <div className="grid gap-5">
          <p className="text-sm">
            <span className="font-medium">{file.name}</span> has {file.csv.rows.length.toLocaleString('en')}{' '}
            {file.csv.rows.length === 1 ? 'row' : 'rows'}. Check that each column went to the right place.
          </p>
          <ul className="divide-y divide-border border-y">
            {fields.map((field) => {
              const column = map[field.key] ?? null
              const samples =
                column === null
                  ? []
                  : file.csv.rows
                      .map((r) => r[column])
                      .filter(Boolean)
                      .slice(0, 3)
              const items = [
                { value: null, label: 'Not in this file' },
                ...file.csv.headers.map((header, i) => ({ value: i, label: header || `Column ${i + 1}` })),
              ]
              return (
                <li
                  key={field.key}
                  className="grid items-center gap-x-6 gap-y-2 py-3 text-sm @2xl:grid-cols-[9rem_14rem_minmax(0,1fr)]"
                >
                  <div className="flex items-baseline justify-between gap-2 @2xl:grid">
                    <span className="font-medium">{field.label}</span>
                    {field.required && <span className="text-muted-foreground text-xs">Needed</span>}
                  </div>
                  <Select
                    items={items}
                    value={column}
                    onValueChange={(next) =>
                      // A column can only go to one place, so taking it here frees it there.
                      setMap((now) => ({
                        ...Object.fromEntries(
                          Object.entries(now).map(([k, v]) => [k, next !== null && v === next ? null : v]),
                        ),
                        [field.key]: next as number | null,
                      }))
                    }
                  >
                    <SelectTrigger
                      aria-label={`Column for ${field.label}`}
                      aria-invalid={(field.required && column === null) || undefined}
                      placeholder="Not in this file"
                    />
                    <SelectContent>
                      {items.map((item) => (
                        <SelectItem key={String(item.value)} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex min-w-0 gap-5 text-muted-foreground empty:hidden">
                    {samples.map((sample, i) => (
                      <span key={i} className="truncate" title={sample}>
                        {sample}
                      </span>
                    ))}
                    {column !== null && !samples.length && 'This column is empty'}
                  </div>
                </li>
              )
            })}
          </ul>
          {unused.length > 0 && (
            <p className="text-muted-foreground text-sm">Not imported: {unused.join(', ')}.</p>
          )}
          <Actions
            back={
              <Button variant="secondary" onClick={restart}>
                Choose another file
              </Button>
            }
            note={
              missing.length > 0 &&
              `Choose a column for ${missing.map((f) => f.label.toLowerCase()).join(' and ')}.`
            }
          >
            <Button disabled={missing.length > 0} onClick={toRows}>
              Check the rows
            </Button>
          </Actions>
        </div>
      )}

      {step === 2 && (
        <div className="grid gap-5">
          <p role="status" className="text-sm">
            <span className="font-medium">{count(ready.length)} ready.</span>{' '}
            {skipped.length > 0
              ? `${skipped.length} ${skipped.length === 1 ? 'row stays' : 'rows stay'} out unless you fix ${skipped.length === 1 ? 'it' : 'them'} here.`
              : 'Nothing is left out.'}
          </p>
          {shown.length > 0 && (
            <ul className="divide-y divide-border border-y">
              {rows
                .filter((row) => shown.includes(row.line))
                .map((row) => (
                  <FixRow
                    key={row.line}
                    row={row}
                    fields={fields}
                    out={leftOut.has(row.line)}
                    onOut={(out) =>
                      setLeftOut((now) => {
                        const next = new Set(now)
                        if (out) next.add(row.line)
                        else next.delete(row.line)
                        return next
                      })
                    }
                    onChange={(key, value) =>
                      setRows((now) =>
                        now.map((r) =>
                          r.line === row.line ? { ...r, values: { ...r.values, [key]: value } } : r,
                        ),
                      )
                    }
                  />
                ))}
            </ul>
          )}
          <Actions
            back={
              <Button variant="secondary" disabled={busy} onClick={() => setStep(1)}>
                Back to columns
              </Button>
            }
          >
            <Button loading={busy} disabled={!ready.length} onClick={send}>
              Import {count(ready.length)}
            </Button>
          </Actions>
        </div>
      )}

      {step === 3 && result && (
        <div className="grid gap-5">
          <p role="status" className="flex items-start gap-2.5 text-lg">
            <CheckCircleIcon aria-hidden weight="fill" className="mt-1 size-5 shrink-0 text-success-text" />
            <span>
              <span className="font-semibold">{count(result.added)} imported.</span>{' '}
              {result.skipped.length
                ? `${result.skipped.length} ${result.skipped.length === 1 ? 'row was' : 'rows were'} skipped.`
                : 'Every row went in.'}
            </span>
          </p>
          {result.skipped.length > 0 && (
            <div>
              <h3 className="pb-2 font-semibold text-sm">Skipped, and why</h3>
              <ul className="max-h-80 divide-y divide-border overflow-y-auto border-y text-sm">
                {result.skipped.map((row) => (
                  <li
                    key={row.line}
                    className="grid gap-x-6 py-2.5 @xl:grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,1.4fr)]"
                  >
                    <span className="text-muted-foreground tabular-nums">Row {row.line}</span>
                    <span className="truncate font-medium">{nameOf(row, fields)}</span>
                    <span>{row.reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {after}
            {result.skipped.length > 0 && (
              <Button
                variant="outline"
                onClick={() =>
                  downloadText(
                    `${noun[1]}-skipped.csv`,
                    toCsv(
                      [...fields.map((f) => f.label), 'Reason'],
                      result.skipped.map((r) => [...fields.map((f) => r.values[f.key] ?? ''), r.reason]),
                    ),
                    'text/csv',
                  )
                }
              >
                <DownloadSimpleIcon /> Download skipped rows
              </Button>
            )}
            <Button variant="ghost" onClick={restart}>
              Import another file
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}

const badLines = (rows: readonly ImportRow[], fields: readonly ImportField[]) =>
  rows.filter((row) => Object.keys(checkRow(row.values, fields)).length > 0).map((row) => row.line)

/** The first value the row has, so a person knows which one it is. */
const nameOf = (row: ImportRow, fields: readonly ImportField[]) =>
  fields.map((f) => row.values[f.key]).find(Boolean) ?? 'Empty row'

function Actions({ back, note, children }: { back: ReactNode; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col-reverse gap-2 @lg:flex-row @lg:items-center @lg:justify-between">
      {back}
      <div className="flex flex-col gap-2 @lg:flex-row @lg:items-center @lg:gap-4">
        {note && <p className="text-muted-foreground text-sm">{note}</p>}
        {children}
      </div>
    </div>
  )
}

function FixRow({
  row,
  fields,
  out,
  onOut,
  onChange,
}: {
  row: ImportRow
  fields: ImportField[]
  out: boolean
  onOut: (out: boolean) => void
  onChange: (key: string, value: string) => void
}) {
  /** The boxes that were wrong at first stay boxes, even when they are right now. */
  const [open] = useState(() => Object.keys(checkRow(row.values, fields)))
  const problems = checkRow(row.values, fields)
  const fixed = !out && Object.keys(problems).length === 0
  const rest = fields.filter((f) => !open.includes(f.key) && row.values[f.key])
  return (
    <li className="grid items-start gap-x-6 gap-y-3 py-4 text-sm @2xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_6.5rem]">
      <div className={cn('min-w-0', out && 'opacity-55')}>
        <p className="flex items-center gap-1.5 text-muted-foreground tabular-nums">
          Row {row.line}
          {fixed && (
            <span className="inline-flex items-center gap-1 font-medium text-success-text">
              <CheckCircleIcon aria-hidden weight="fill" className="size-4" /> Fixed
            </span>
          )}
        </p>
        {rest.map((field, i) => (
          <p
            key={field.key}
            className={cn('wrap-break-word', i === 0 ? 'font-medium' : 'text-muted-foreground')}
          >
            {/* The first value says who it is. The rest need their name, or a bare "2" means nothing. */}
            {i > 0 && `${field.label}: `}
            {row.values[field.key]}
          </p>
        ))}
      </div>
      <div className="grid gap-3">
        {fields
          .filter((f) => open.includes(f.key))
          .map((field) => (
            <Field key={field.key} invalid={!out && Boolean(problems[field.key])} disabled={out}>
              <FieldLabel>{field.label}</FieldLabel>
              <Input
                value={row.values[field.key] ?? ''}
                onValueChange={(value) => onChange(field.key, value)}
              />
              {!out && problems[field.key] && <FieldError match>{problems[field.key]}</FieldError>}
            </Field>
          ))}
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2.5 justify-self-start @2xl:mt-6 @2xl:-mr-2.5 @2xl:ml-0 @2xl:justify-self-end"
        aria-label={out ? `Put row ${row.line} back` : `Leave out row ${row.line}`}
        onClick={() => onOut(!out)}
      >
        {out ? (
          <>
            <ArrowCounterClockwiseIcon /> Put back
          </>
        ) : (
          'Leave out'
        )}
      </Button>
    </li>
  )
}
