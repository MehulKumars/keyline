'use client'

import { CheckIcon, XIcon } from '@phosphor-icons/react'
import type { MouseEvent } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface DiffLine {
  type: 'same' | 'added' | 'removed'
  text: string
}

export interface DiffHunk {
  id: string
  /** Line number of the first line, before and after. */
  oldStart: number
  newStart: number
  lines: DiffLine[]
  /** Where it is, such as the name of the function. */
  title?: string
  decision?: 'accepted' | 'rejected'
}

/** Reads the output of `git diff` for one file into hunks. */
export function parsePatch(patch: string): DiffHunk[] {
  const hunks: DiffHunk[] = []
  let left = 0
  let right = 0
  for (const raw of patch.split(/\r?\n/)) {
    const head = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@ ?(.*)$/.exec(raw)
    if (head) {
      left = Number(head[2] ?? 1)
      right = Number(head[4] ?? 1)
      hunks.push({
        id: `${head[1]}-${head[3]}`,
        oldStart: Number(head[1]),
        newStart: Number(head[3]),
        title: head[5] || undefined,
        lines: [],
      })
      continue
    }
    // The counts in the header say where a hunk ends, so "--- a/file" is never read as a removed line.
    const hunk = hunks.at(-1)
    if (!hunk || (left <= 0 && right <= 0) || raw.startsWith('\\')) continue
    const type = raw[0] === '+' ? 'added' : raw[0] === '-' ? 'removed' : 'same'
    if (type !== 'added') left--
    if (type !== 'removed') right--
    hunk.lines.push({ type, text: raw.slice(1) })
  }
  return hunks
}

export interface DiffViewProps {
  hunks: DiffHunk[]
  filename?: string
  /** Give both to let the person decide on each change. */
  onAccept?: (id: string) => void
  onReject?: (id: string) => void
  /** Takes a decision back. */
  onUndo?: (id: string) => void
  /** Long lines wrap. Turn it off for code where columns matter; it then scrolls sideways. */
  wrap?: boolean
  className?: string
}

const look = {
  same: { sign: ' ', word: '', row: '', mark: 'text-muted-foreground' },
  added: { sign: '+', word: 'Added: ', row: 'bg-success-soft', mark: 'text-success-text' },
  removed: { sign: '−', word: 'Removed: ', row: 'bg-destructive-soft', mark: 'text-destructive-text' },
}

function Lines({ hunk, wrap }: { hunk: DiffHunk; wrap: boolean }) {
  let before = hunk.oldStart
  let after = hunk.newStart
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls
    <div
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
      tabIndex={0}
      role="group"
      aria-label={hunk.title ?? `Lines from ${hunk.newStart}`}
      className={cn(
        'overflow-x-auto font-mono text-sm -outline-offset-2 transition-opacity duration-quick',
        hunk.decision === 'rejected' && 'opacity-45',
      )}
    >
      <div className={cn('py-1', !wrap && 'min-w-max')}>
        {hunk.lines.map((line, i) => {
          const { sign, word, row, mark } = look[line.type]
          const old = line.type === 'added' ? '' : before++
          const now = line.type === 'removed' ? '' : after++
          const hang = Math.min(12, line.text.search(/\S|$/)) + 2
          return (
            <div key={i} className={cn('flex pr-3', row)}>
              <span
                aria-hidden
                className="w-10 shrink-0 select-none pt-px pr-2 text-right text-muted-foreground text-xs leading-[inherit] tabular-nums max-sm:hidden"
              >
                {old}
              </span>
              <span
                aria-hidden
                className="w-10 shrink-0 select-none pt-px pr-2 text-right text-muted-foreground text-xs leading-[inherit] tabular-nums"
              >
                {now}
              </span>
              <span aria-hidden className={cn('w-5 shrink-0 select-none font-medium', mark)}>
                {sign}
              </span>
              <span className="sr-only">{word}</span>
              <span
                // A wrapped line goes on two columns further in than it starts.
                style={wrap ? { paddingLeft: `${hang}ch`, textIndent: `-${hang}ch` } : undefined}
                className={cn(
                  'min-w-0 flex-1',
                  wrap ? 'wrap-anywhere whitespace-pre-wrap' : 'whitespace-pre',
                )}
              >
                {line.text || ' '}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** The pressed button goes away, so focus moves to the change it belongs to. */
function decide(event: MouseEvent<HTMLElement>, run: (id: string) => void, id: string) {
  event.currentTarget.closest('section')?.focus()
  run(id)
}

/** What changed in a text, line by line, with a choice for each change when someone has to agree to it. */
export function DiffView({
  hunks,
  filename,
  onAccept,
  onReject,
  onUndo,
  wrap = true,
  className,
}: DiffViewProps) {
  const count = (type: DiffLine['type']) =>
    hunks.reduce((sum, h) => sum + h.lines.filter((l) => l.type === type).length, 0)
  const decides = Boolean(onAccept && onReject)

  return (
    <figure
      data-slot="diff-view"
      className={cn(
        'w-full min-w-0 overflow-hidden rounded-lg border border-border bg-background',
        className,
      )}
    >
      <figcaption className="flex items-baseline gap-3 border-border border-b bg-sunken px-3 py-2 text-xs">
        <span className="min-w-0 flex-1 truncate font-mono" title={filename}>
          {filename ?? 'Changes'}
        </span>
        <span className="shrink-0 tabular-nums">
          <span className="text-success-text">{count('added')} added</span>
          <span className="ml-3 text-destructive-text">{count('removed')} removed</span>
        </span>
      </figcaption>
      {hunks.length === 0 && (
        <p className="px-3 py-6 text-muted-foreground text-sm">Nothing changed in this file.</p>
      )}
      <div className="divide-y divide-border">
        {hunks.map((hunk, i) => (
          <section
            key={hunk.id}
            tabIndex={-1}
            className="-outline-offset-2"
            data-decision={hunk.decision}
            aria-label={`Change ${i + 1} of ${hunks.length}`}
          >
            {(hunk.title || decides) && (
              <div className="flex min-h-11 items-center gap-1.5 py-1.5 pr-1.5 pl-3 text-sm">
                <span className="min-w-0 flex-1 truncate text-muted-foreground text-xs" title={hunk.title}>
                  {hunk.title ?? `Line ${hunk.newStart}`}
                </span>
                {/* Always there, because words that arrive together with a status are often not read. */}
                <span role="status">
                  {hunk.decision && (
                    <span
                      className={cn(
                        'inline-flex h-control-sm items-center gap-1.5 px-1',
                        hunk.decision === 'accepted' ? 'text-success-text' : 'text-muted-foreground',
                      )}
                    >
                      {hunk.decision === 'accepted' ? (
                        <CheckIcon aria-hidden weight="bold" className="size-3.5" />
                      ) : (
                        <XIcon aria-hidden weight="bold" className="size-3.5" />
                      )}
                      {hunk.decision === 'accepted' ? 'Accepted' : 'Rejected'}
                    </span>
                  )}
                </span>
                {hunk.decision && onUndo && (
                  <Button size="sm" variant="ghost" onClick={(event) => decide(event, onUndo, hunk.id)}>
                    Undo
                  </Button>
                )}
                {!hunk.decision && onAccept && onReject && (
                  <>
                    <Button size="sm" variant="ghost" onClick={(event) => decide(event, onReject, hunk.id)}>
                      Reject
                    </Button>
                    <Button size="sm" variant="outline" onClick={(event) => decide(event, onAccept, hunk.id)}>
                      Accept
                    </Button>
                  </>
                )}
              </div>
            )}
            <Lines hunk={hunk} wrap={wrap} />
          </section>
        ))}
      </div>
    </figure>
  )
}
