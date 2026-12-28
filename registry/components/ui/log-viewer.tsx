'use client'

import {
  ArrowDownIcon,
  ArrowElbowDownLeftIcon,
  CaretDownIcon,
  CaretUpIcon,
  MagnifyingGlassIcon,
} from '@phosphor-icons/react'
import {
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogLine {
  text: string
  /** As it should be read, for example `14:02:11.083`. */
  time?: string
  level?: LogLevel
}

export interface LogViewerProps extends Omit<ComponentProps<'section'>, 'children'> {
  lines: LogLine[]
  /** Names the log, such as the service it comes from. */
  label: string
  /** Lines are still arriving. Stays at the end until the person scrolls up. */
  live?: boolean
  /** Starts with long lines wrapped. Good for short logs. */
  defaultWrap?: boolean
  /** Shown when there are no lines at all. */
  empty?: ReactNode
}

/** In pixels, set on each row, because the spacing of a theme would change it. */
const ROW = 24
const SPARE = 12
const levels: LogLevel[] = ['error', 'warn', 'info', 'debug']
const names: Record<LogLevel, string> = { error: 'Errors', warn: 'Warnings', info: 'Info', debug: 'Debug' }
const colours: Record<LogLevel, string> = {
  error: 'text-destructive-text',
  warn: 'text-warning-text',
  info: 'text-muted-foreground',
  debug: 'text-muted-foreground',
}

const asText = (line: LogLine) => [line.time, line.level?.toUpperCase(), line.text].filter(Boolean).join(' ')

function Marked({ text, find }: { text: string; find: string }) {
  if (!find) return text
  const parts: ReactNode[] = []
  const low = text.toLowerCase()
  let from = 0
  for (let at = low.indexOf(find); at !== -1; at = low.indexOf(find, from)) {
    parts.push(
      text.slice(from, at),
      <mark key={at} className="rounded-xs bg-warning-soft text-warning-text">
        {text.slice(at, at + find.length)}
      </mark>,
    )
    from = at + find.length
  }
  return [...parts, text.slice(from)]
}

/** Reads thousands of lines without slowing down: only the lines on screen are in the page. */
export function LogViewer({
  lines,
  label,
  live = false,
  defaultWrap = false,
  empty = 'No lines yet. They appear here as soon as something is written.',
  className,
  ...props
}: LogViewerProps) {
  const box = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState<LogLevel[]>([])
  const [search, setSearch] = useState('')
  const [hit, setHit] = useState(0)
  const [wrap, setWrap] = useState(defaultWrap)
  const [follow, setFollow] = useState(live)
  const [view, setView] = useState({ top: 0, height: 480 })
  /** Numbers of the first and last chosen line, in the whole log. */
  const [chosen, setChosen] = useState<[number, number] | null>(null)
  /** Real heights of wrapped lines, by line number. Lines not seen yet count as one row. */
  const [tall, setTall] = useState<Record<number, number>>({})
  const find = useDeferredValue(search.trim().toLowerCase())

  const rows = useMemo(
    () =>
      lines.flatMap((line, index) =>
        shown.length === 0 || shown.includes(line.level ?? 'info') ? { line, index } : [],
      ),
    [lines, shown],
  )
  const hits = useMemo(
    () => (find ? rows.flatMap((row, i) => (row.line.text.toLowerCase().includes(find) ? i : [])) : []),
    [rows, find],
  )
  const counts = useMemo(() => {
    const all = { debug: 0, info: 0, warn: 0, error: 0 }
    for (const line of lines) all[line.level ?? 'info']++
    return all
  }, [lines])

  /** Where each row starts. Without wrapping every row is the same height. */
  const starts = useMemo(() => {
    if (!wrap) return null
    const all = new Float64Array(rows.length + 1)
    rows.forEach((row, i) => {
      all[i + 1] = (all[i] ?? 0) + (tall[row.index] ?? ROW)
    })
    return all
  }, [wrap, rows, tall])
  const startOf = (i: number) => (starts ? (starts[i] ?? 0) : i * ROW)
  const total = startOf(rows.length)

  function rowAt(y: number) {
    if (!starts) return Math.floor(y / ROW)
    let low = 0
    let high = rows.length
    while (low < high) {
      const middle = (low + high) >> 1
      if ((starts[middle + 1] ?? 0) <= y) low = middle + 1
      else high = middle
    }
    return low
  }
  const first = Math.max(0, Math.min(rowAt(view.top), rows.length) - SPARE)
  const last = Math.min(rows.length, rowAt(view.top + view.height) + SPARE)

  useEffect(() => {
    const element = box.current
    if (!element) return
    const watch = new ResizeObserver(() => {
      setTall({})
      setView({ top: element.scrollTop, height: element.clientHeight })
    })
    watch.observe(element)
    return () => watch.disconnect()
  }, [])

  // Measure wrapped lines once they are in the page.
  useLayoutEffect(() => {
    if (!wrap || !box.current) return
    const found: Record<number, number> = {}
    for (const element of box.current.querySelectorAll<HTMLElement>('[data-line]')) {
      const index = Number(element.dataset.line)
      if ((tall[index] ?? ROW) !== element.offsetHeight) found[index] = element.offsetHeight
    }
    if (Object.keys(found).length > 0) setTall((old) => ({ ...old, ...found }))
  })

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the log grows
  useLayoutEffect(() => {
    if (follow && box.current) box.current.scrollTop = box.current.scrollHeight
  }, [follow, total])

  function goTo(row: number) {
    const element = box.current
    if (!element) return
    setFollow(false)
    element.scrollTop = Math.max(0, startOf(row) - element.clientHeight / 2 + ROW)
  }
  function step(by: number) {
    if (hits.length === 0) return
    const next = (hit + by + hits.length) % hits.length
    setHit(next)
    goTo(hits[next] ?? 0)
  }

  function choose(event: MouseEvent, index: number) {
    setChosen((old) => {
      if (event.shiftKey && old) return [old[0], index]
      return old && old[0] === index && old[1] === index ? null : [index, index]
    })
  }
  const from = chosen ? Math.min(...chosen) : -1
  const to = chosen ? Math.max(...chosen) : -1
  const picked = chosen ? rows.filter((row) => row.index >= from && row.index <= to) : rows
  const width = String(lines.length).length

  return (
    <section
      data-slot="log-viewer"
      aria-label={label}
      className={cn('panel flex h-112 w-full min-w-0 flex-col overflow-hidden', className)}
      onKeyDown={(event: KeyboardEvent) => {
        if (event.key === 'Escape') setChosen(null)
      }}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2 border-border border-b p-2">
        <InputGroup className="h-control-sm min-w-52 flex-1">
          <InputGroupAddon>
            <MagnifyingGlassIcon />
          </InputGroupAddon>
          <InputGroupInput
            aria-label={`Search in ${label}`}
            placeholder="Search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setHit(0)
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              step(event.shiftKey ? -1 : 1)
            }}
          />
          {find && (
            <>
              <span role="status" className="shrink-0 px-1 text-muted-foreground text-xs tabular-nums">
                {hits.length === 0 ? 'Not found' : `${hit + 1} of ${hits.length}`}
              </span>
              <InputGroupButton
                size="icon-sm"
                aria-label="Hit before"
                disabled={hits.length === 0}
                onClick={() => step(-1)}
              >
                <CaretUpIcon />
              </InputGroupButton>
              <InputGroupButton
                size="icon-sm"
                aria-label="Next hit"
                disabled={hits.length === 0}
                onClick={() => step(1)}
              >
                <CaretDownIcon />
              </InputGroupButton>
            </>
          )}
        </InputGroup>
        <ToggleGroup
          variant="plain"
          multiple
          aria-label="Levels to show"
          className="no-scrollbar min-w-0 flex-nowrap overflow-x-auto max-sm:flex-1"
          value={shown}
          onValueChange={(value) => setShown(value as LogLevel[])}
        >
          {levels
            .filter((level) => counts[level] > 0)
            .map((level) => (
              <ToggleGroupItem key={level} value={level}>
                {names[level]}
                <span className="font-normal text-muted-foreground tabular-nums">
                  {counts[level].toLocaleString('en')}
                </span>
              </ToggleGroupItem>
            ))}
        </ToggleGroup>
        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Wrap long lines"
            aria-pressed={wrap}
            className="aria-pressed:bg-accent"
            onClick={() => setWrap(!wrap)}
          >
            <ArrowElbowDownLeftIcon />
          </Button>
          <CopyButton
            disabled={rows.length === 0}
            value={picked.map((row) => asText(row.line)).join('\n')}
            label={chosen ? `Copy ${picked.length} chosen lines` : 'Copy all lines shown'}
          />
        </div>
      </div>

      <div className="relative min-h-0 flex-1 bg-sunken">
        <div
          ref={box}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
          tabIndex={0}
          role="log"
          aria-label={label}
          // Thousands of lines read aloud help nobody.
          aria-live="off"
          className="h-full overflow-auto overscroll-contain font-mono text-xs -outline-offset-2"
          onScroll={(event) => {
            const { scrollTop, clientHeight, scrollHeight } = event.currentTarget
            setView({ top: scrollTop, height: clientHeight })
            if (live) setFollow(scrollHeight - scrollTop - clientHeight < ROW)
          }}
        >
          {rows.length === 0 ? (
            <p className="p-4 font-sans text-muted-foreground text-sm">
              {lines.length === 0 ? empty : 'No lines at the chosen levels.'}
            </p>
          ) : (
            <div className={cn('relative', !wrap && 'min-w-max')} style={{ height: total }}>
              <div className="min-w-full" style={{ transform: `translateY(${startOf(first)}px)` }}>
                {rows.slice(first, last).map(({ line, index }, i) => {
                  const isHit = hits.length > 0 && hits[hit] === first + i
                  return (
                    <div
                      key={index}
                      data-line={index}
                      data-chosen={(index >= from && index <= to) || undefined}
                      style={{ minHeight: ROW, lineHeight: `${ROW}px` }}
                      className={cn(
                        'flex items-start gap-3 pr-4 hover:bg-accent',
                        line.level === 'error' && 'bg-destructive-soft hover:bg-destructive-soft',
                        isHit && 'shadow-[inset_2px_0_0_var(--warning)]',
                        'data-chosen:bg-brand-soft data-chosen:hover:bg-brand-soft',
                      )}
                    >
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label={`Line ${index + 1}`}
                        className="shrink-0 select-none pl-3 text-right text-muted-foreground tabular-nums hover:text-foreground"
                        style={{ minWidth: `calc(${width}ch + 0.75rem)` }}
                        onClick={(event) => choose(event, index)}
                      >
                        {index + 1}
                      </button>
                      {line.time && (
                        <span className="shrink-0 text-muted-foreground max-sm:hidden">{line.time}</span>
                      )}
                      <span className={cn('w-[5ch] shrink-0', colours[line.level ?? 'info'])}>
                        {line.level ?? 'info'}
                      </span>
                      <span className={wrap ? 'wrap-anywhere min-w-0 whitespace-pre-wrap' : 'whitespace-pre'}>
                        <Marked text={line.text} find={find} />
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
        {live && !follow && rows.length > 0 && (
          <Button
            variant="secondary"
            size="sm"
            className="absolute right-4 bottom-4 shadow-md"
            onClick={() => setFollow(true)}
          >
            <ArrowDownIcon />
            Follow the end
          </Button>
        )}
      </div>

      <p className="flex justify-between gap-4 border-border border-t px-3 py-1.5 text-muted-foreground text-xs tabular-nums">
        <span>
          {chosen
            ? `${picked.length} ${picked.length === 1 ? 'line' : 'lines'} chosen, Shift and click for a range`
            : lines.length === 0
              ? 'No lines'
              : `${rows.length.toLocaleString('en')} of ${lines.length.toLocaleString('en')} lines`}
        </span>
        {live && lines.length > 0 && <span>{follow ? 'Following the end' : 'Paused where you are'}</span>}
      </p>
    </section>
  )
}
