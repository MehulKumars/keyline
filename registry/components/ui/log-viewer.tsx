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
  useId,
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

/** The row at this height, or the number of rows when it is below the last one. */
function rowAt(count: number, y: number, starts: ArrayLike<number> | null) {
  if (!starts) return Math.min(count, Math.max(0, Math.floor(y / ROW)))
  let low = 0
  let high = count
  while (low < high) {
    const middle = (low + high) >> 1
    if ((starts[middle + 1] ?? 0) <= y) low = middle + 1
    else high = middle
  }
  return low
}

/**
 * The first row to draw and the one after the last, with some spare on both sides.
 * `starts` says where each row begins, and the end of the last one, when heights differ.
 */
export function visibleRows(
  count: number,
  top: number,
  height: number,
  starts: ArrayLike<number> | null = null,
): [first: number, end: number] {
  return [
    Math.max(0, rowAt(count, top, starts) - SPARE),
    Math.min(count, rowAt(count, top + height, starts) + 1 + SPARE),
  ]
}

/**
 * Reads thousands of lines without slowing down: only the lines on screen are in the page.
 * Arrow keys choose a line, Shift chooses more, Ctrl or Command with C copies them.
 */
export function LogViewer({
  lines,
  label,
  live = false,
  defaultWrap = false,
  empty = 'No lines yet. They appear here as soon as something is written.',
  className,
  ...props
}: LogViewerProps) {
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  /** The keyboard moved last, so the line it is on has to stay in view. */
  const byKey = useRef(false)
  const [shown, setShown] = useState<LogLevel[]>([])
  const [search, setSearch] = useState('')
  const [hit, setHit] = useState(0)
  const [wrap, setWrap] = useState(defaultWrap)
  const [follow, setFollow] = useState(live)
  const [view, setView] = useState({ top: 0, height: 480 })
  /** Where choosing began and the line it has reached, as numbers in the whole log. */
  const [chosen, setChosen] = useState<[number, number] | null>(null)
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null)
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

  const hasRows = rows.length > 0
  const [first, last] = visibleRows(rows.length, view.top, view.height, starts)

  // biome-ignore lint/correctness/useExhaustiveDependencies: the box is only there while it has rows
  useEffect(() => {
    const element = box.current
    if (!element) return
    const watch = new ResizeObserver(() => {
      setTall({})
      setView({ top: element.scrollTop, height: element.clientHeight })
    })
    watch.observe(element)
    return () => watch.disconnect()
  }, [hasRows])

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

  // Runs again when heights change, because wrapped lines are only known once they were drawn.
  // biome-ignore lint/correctness/useExhaustiveDependencies: follows the line and the heights
  useLayoutEffect(() => {
    const element = box.current
    if (!byKey.current || !chosen || !element) return
    const row = rows.findIndex((each) => each.index === chosen[1])
    if (row === -1) return
    const end = startOf(row + 1)
    if (startOf(row) < element.scrollTop) element.scrollTop = startOf(row)
    else if (end > element.scrollTop + element.clientHeight) element.scrollTop = end - element.clientHeight
  }, [chosen, starts])

  function goTo(row: number) {
    const element = box.current
    if (!element) return
    setFollow(false)
    byKey.current = false
    element.scrollTop = Math.max(0, startOf(row) - element.clientHeight / 2 + ROW)
  }
  function step(by: number) {
    if (hits.length === 0) return
    const next = (hit + by + hits.length) % hits.length
    setHit(next)
    goTo(hits[next] ?? 0)
  }

  function choose(next: [number, number] | null) {
    setChosen(next)
    setCopied(null)
  }
  function click(event: MouseEvent) {
    const number = (event.target as Element).closest('[data-number]')
    if (!number) return
    const index = Number(number.closest<HTMLElement>('[data-line]')?.dataset.line)
    byKey.current = false
    setFollow(false)
    if (event.shiftKey && chosen) choose([chosen[0], index])
    else choose(chosen?.[0] === index && chosen[1] === index ? null : [index, index])
  }
  function move(by: number, extend: boolean) {
    let row = by
    if (chosen) {
      // The line may be hidden by a level now. Then it goes on from the next one that is shown.
      const at = rows.findIndex((each) => each.index >= chosen[1])
      row += at === -1 ? rows.length : at
    } else if (Number.isFinite(by)) {
      row = rowAt(rows.length, by > 0 ? view.top + ROW - 1 : view.top + view.height - ROW, starts)
    }
    row = Math.max(0, Math.min(rows.length - 1, row))
    const index = rows[row]?.index
    if (index === undefined) return
    byKey.current = true
    setFollow(live && row === rows.length - 1)
    choose([extend && chosen ? chosen[0] : index, index])
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(picked.map((row) => asText(row.line)).join('\n'))
      setCopied('yes')
    } catch {
      setCopied('failed')
    }
  }
  function press(event: KeyboardEvent) {
    const command = event.ctrlKey || event.metaKey
    const page = Math.max(1, Math.floor(view.height / ROW) - 1)
    if (command && event.key.toLowerCase() === 'c') {
      // Words marked with the mouse are what the person means to copy.
      if (!chosen || getSelection()?.toString()) return
      copy()
    } else if (command && event.key.toLowerCase() === 'a') {
      const ends = [rows[0]?.index, rows.at(-1)?.index]
      byKey.current = false
      if (ends[0] !== undefined && ends[1] !== undefined) choose([ends[0], ends[1]])
    } else if (event.altKey || command) return
    else if (event.key === 'ArrowDown') move(1, event.shiftKey)
    else if (event.key === 'ArrowUp') move(-1, event.shiftKey)
    else if (event.key === 'PageDown') move(page, event.shiftKey)
    else if (event.key === 'PageUp') move(-page, event.shiftKey)
    else if (event.key === 'Home') move(Number.NEGATIVE_INFINITY, event.shiftKey)
    else if (event.key === 'End') move(Number.POSITIVE_INFINITY, event.shiftKey)
    else return
    event.preventDefault()
  }
  const from = chosen ? Math.min(...chosen) : -1
  const to = chosen ? Math.max(...chosen) : -1
  const picked = chosen ? rows.filter((row) => row.index >= from && row.index <= to) : rows
  const width = String(lines.length).length
  const amount = `${picked.length.toLocaleString('en')} ${picked.length === 1 ? 'line' : 'lines'}`
  const drawn = chosen !== null && rows.slice(first, last).some((row) => row.index === chosen[1])

  return (
    <section
      data-slot="log-viewer"
      aria-label={label}
      className={cn('panel flex h-112 w-full min-w-0 flex-col overflow-hidden', className)}
      onKeyDown={(event: KeyboardEvent) => {
        if (event.key === 'Escape') choose(null)
      }}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2 border-border border-b p-2">
        <InputGroup className="h-control-sm min-w-52 flex-1 max-sm:basis-full">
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
          onValueChange={(value) => {
            setShown(value as LogLevel[])
            setHit(0)
          }}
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
            label={chosen ? `Copy ${amount}` : 'Copy all lines shown'}
          />
        </div>
      </div>

      <div className="relative min-h-0 flex-1 bg-sunken">
        {rows.length === 0 ? (
          <p className="p-4 font-sans text-muted-foreground text-sm">
            {lines.length === 0 ? empty : 'No lines at the chosen levels.'}
          </p>
        ) : (
          <div
            ref={box}
            // A list to choose from, so that screen readers pass the arrow keys on and read the line reached.
            role="listbox"
            tabIndex={0}
            aria-label={`Lines of ${label}`}
            aria-multiselectable
            aria-activedescendant={drawn ? `${id}-${chosen[1]}` : undefined}
            className={cn(
              'group/log h-full overflow-auto overscroll-contain font-mono text-xs -outline-offset-2',
              // The line it is on carries the focus ring then.
              drawn && 'focus-visible:outline-none',
            )}
            onKeyDown={press}
            onClick={click}
            onWheel={() => {
              byKey.current = false
            }}
            onPointerDown={() => {
              byKey.current = false
            }}
            onScroll={(event) => {
              const { scrollTop, clientHeight, scrollHeight } = event.currentTarget
              setView({ top: scrollTop, height: clientHeight })
              if (live) setFollow(scrollHeight - scrollTop - clientHeight < ROW)
            }}
          >
            <div className={cn('relative', !wrap && 'min-w-max')} style={{ height: total }}>
              <div className="min-w-full" style={{ transform: `translateY(${startOf(first)}px)` }}>
                {rows.slice(first, last).map(({ line, index }, i) => {
                  const isHit = hits.length > 0 && hits[hit] === first + i
                  return (
                    // biome-ignore lint/a11y/useFocusableInteractive: the list keeps the focus and points at this line
                    <div
                      key={index}
                      id={`${id}-${index}`}
                      role="option"
                      aria-selected={index >= from && index <= to}
                      aria-posinset={first + i + 1}
                      aria-setsize={rows.length}
                      data-line={index}
                      data-cursor={chosen?.[1] === index || undefined}
                      data-chosen={(index >= from && index <= to) || undefined}
                      style={{ minHeight: ROW, lineHeight: `${ROW}px` }}
                      className={cn(
                        'flex items-start gap-3 pr-4 hover:bg-accent',
                        line.level === 'error' && 'bg-destructive-soft hover:bg-destructive-soft',
                        isHit && 'shadow-[inset_2px_0_0_var(--warning)]',
                        'data-chosen:bg-brand-soft data-chosen:hover:bg-brand-soft',
                        'group-focus-visible/log:data-cursor:outline-1 group-focus-visible/log:data-cursor:outline-ring group-focus-visible/log:data-cursor:-outline-offset-1',
                      )}
                    >
                      <span
                        data-number
                        title="Choose this line. Shift chooses up to here"
                        className="shrink-0 cursor-pointer select-none pl-3 text-right text-muted-foreground tabular-nums hover:text-foreground"
                        style={{ minWidth: `calc(${width}ch + 0.75rem)` }}
                      >
                        {index + 1}
                      </span>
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
          </div>
        )}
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

      <p className="relative flex justify-between gap-4 border-border border-t px-3 py-1.5 text-muted-foreground text-xs tabular-nums">
        <span className="min-w-0 truncate">
          {copied === 'yes' && `${amount} copied`}
          {copied === 'failed' && 'The browser did not allow copying. Use the copy button.'}
          {!copied && chosen && (
            <>
              {amount} chosen
              <span className="pointer-coarse:hidden max-sm:hidden">. Shift chooses more, Ctrl C copies</span>
            </>
          )}
          {!chosen &&
            (lines.length === 0
              ? 'No lines'
              : `${rows.length.toLocaleString('en')} of ${lines.length.toLocaleString('en')} lines`)}
        </span>
        {live && lines.length > 0 && (
          <span className="shrink-0">{follow ? 'Following the end' : 'Paused where you are'}</span>
        )}
        {/* One line is read out by the list itself. */}
        <span role="status" className="sr-only">
          {chosen && copied === 'yes' && `${amount} copied`}
          {chosen && copied === 'failed' && 'Could not copy'}
          {chosen && !copied && picked.length !== 1 && `${amount} chosen`}
        </span>
      </p>
    </section>
  )
}
