'use client'

import { Field as FieldPrimitive } from '@base-ui/react/field'
import { CheckIcon, LightbulbIcon, WarningIcon, XIcon } from '@phosphor-icons/react'
import { type ComponentProps, type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { cn } from '@/lib/cn'

export interface CodeCheck {
  /** What should be true, as a sentence: "An empty basket costs 0." */
  say: string
  pass: boolean
  /** What came out instead: "Your function gave 3." Shown when it failed. */
  got?: ReactNode
}

export interface CodeRun {
  checks: CodeCheck[]
  /** Set when the code stopped before the end. */
  error?: { say: string; line?: number }
}

export interface CodeEditorProps extends Omit<ComponentProps<'textarea'>, 'value' | 'onChange'> {
  value: string
  onValueChange: (value: string) => void
  /** Called on Ctrl or Command and Enter. */
  onRun?: () => void
  /** A line to mark as wrong, starting at 1. */
  badLine?: number
  /** What Tab puts in. */
  indent?: string
}

/** A plain text box that behaves like a code editor: line numbers, Tab, and indents that carry on. */
export function CodeEditor({
  value,
  onValueChange,
  onRun,
  badLine,
  indent = '  ',
  className,
  ...props
}: CodeEditorProps) {
  // Escape gives Tab back to the browser, so nobody is caught in the box.
  const leaving = useRef(false)
  const lines = value.split('\n').length

  const insert = (el: HTMLTextAreaElement, text: string, from = el.selectionStart, to = el.selectionEnd) => {
    el.setSelectionRange(from, to)
    // execCommand keeps undo working. The second way is for browsers that have dropped it.
    if (!document.execCommand?.(text ? 'insertText' : 'delete', false, text)) {
      el.setRangeText(text, from, to, 'end')
      onValueChange(el.value)
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      onRun?.()
      return
    }
    if (e.key === 'Escape') {
      leaving.current = true
      return
    }
    if (e.key === 'Tab' && !leaving.current && !el.readOnly) {
      e.preventDefault()
      const { selectionStart: from, selectionEnd: to } = el
      const top = value.lastIndexOf('\n', from - 1) + 1
      if (from === to && !e.shiftKey) {
        insert(el, indent)
        return
      }
      const old = value.slice(top, to)
      const next = old
        .split('\n')
        .map((line) =>
          e.shiftKey
            ? line.startsWith(indent)
              ? line.slice(indent.length)
              : line.trimStart()
            : indent + line,
        )
        .join('\n')
      if (next === old) return
      insert(el, next, top, to)
      if (from === to) {
        const caret = Math.max(top, from - (old.length - next.length))
        el.setSelectionRange(caret, caret)
      } else el.setSelectionRange(top, top + next.length)
      return
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      const top = value.lastIndexOf('\n', el.selectionStart - 1) + 1
      const line = value.slice(top, el.selectionStart)
      const lead = line.match(/^\s*/)?.[0] ?? ''
      const deeper = /[{([:]\s*$/.test(line) ? indent : ''
      if (lead || deeper) {
        e.preventDefault()
        insert(el, `\n${lead}${deeper}`)
      }
    }
    if (e.key !== 'Shift' && e.key !== 'Tab') leaving.current = false
  }

  return (
    <div
      data-slot="code-editor"
      className={cn(
        'max-h-[28rem] overflow-auto rounded-md border border-input bg-sunken font-mono text-sm',
        // Small code is hard to hit with a thumb.
        'max-sm:text-base',
        'has-focus-visible:outline-2 has-focus-visible:outline-ring has-focus-visible:-outline-offset-1',
        className,
      )}
    >
      <div className="grid min-w-full grid-cols-[auto_minmax(0,1fr)]">
        <div
          aria-hidden
          className="sticky left-0 z-10 select-none bg-sunken py-3 text-right text-muted-foreground tabular-nums"
        >
          {Array.from({ length: lines }, (_, i) => (
            <div
              key={i}
              className={cn(
                'min-w-11 pr-3 pl-3',
                badLine === i + 1 && 'bg-destructive-soft font-semibold text-destructive-text',
              )}
            >
              {i + 1}
            </div>
          ))}
        </div>
        <FieldPrimitive.Control
          render={
            <textarea
              value={value}
              onChange={(e) => onValueChange(e.target.value)}
              onKeyDown={onKeyDown}
              onBlur={() => {
                leaving.current = false
              }}
              rows={lines}
              wrap="off"
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              className="block w-full resize-none overflow-x-auto overflow-y-hidden whitespace-pre bg-transparent py-3 pr-4 pl-1 outline-none"
              {...props}
            />
          }
        />
      </div>
    </div>
  )
}

export interface CodeExerciseProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  /** What to write, and an example of what goes in and comes out. */
  task: ReactNode
  starter: string
  /** What the person wrote last time. Start over goes back to the starter. */
  defaultCode?: string
  onCodeChange?: (code: string) => void
  /** Runs the code and says what came out. `runCode` does it for JavaScript. */
  run: (code: string) => CodeRun | Promise<CodeRun>
  /** From a question to nearly the answer. Shown one by one. */
  hints?: ReactNode[]
  solution?: string
  /** Why the solution works. Shown with it, and after solving. */
  explanation?: ReactNode
  /** Runs that must fail before the solution can be seen. */
  solutionAfter?: number
  filename?: string
  indent?: string
  onSolved?: (code: string) => void
  /** What comes after solving, such as a button to the next task. */
  after?: ReactNode
}

/** Write code, run it, read what happened, try again. */
export function CodeExercise({
  title,
  task,
  starter,
  defaultCode = starter,
  onCodeChange,
  run,
  hints = [],
  solution,
  explanation,
  solutionAfter = 2,
  filename,
  indent,
  onSolved,
  after,
  className,
  ...props
}: CodeExerciseProps) {
  const id = useId()
  const [code, setCode] = useState(defaultCode)
  const change = (next: string) => {
    setCode(next)
    onCodeChange?.(next)
  }
  const [result, setResult] = useState<CodeRun | null>(null)
  const [ran, setRan] = useState('')
  const [busy, setBusy] = useState(false)
  const [fails, setFails] = useState(0)
  const [shownHints, setShownHints] = useState(0)
  const [showSolution, setShowSolution] = useState(false)

  const checks = result?.checks ?? []
  const passed = checks.filter((c) => c.pass).length
  const solved = !!result && !result.error && checks.length > 0 && passed === checks.length
  const stale = result !== null && ran !== code

  const start = async () => {
    if (busy) return
    setBusy(true)
    let next: CodeRun
    try {
      next = await run(code)
    } catch (e) {
      next = { checks: [], error: { say: e instanceof Error ? e.message : String(e) } }
    }
    setRan(code)
    setResult(next)
    setBusy(false)
    if (!next.error && next.checks.length > 0 && next.checks.every((c) => c.pass)) onSolved?.(code)
    else setFails((n) => n + 1)
  }

  return (
    <section
      data-slot="code-exercise"
      data-solved={solved || undefined}
      aria-labelledby={`${id}-title`}
      className={cn('grid min-w-0 gap-6', className)}
      {...props}
    >
      <div>
        <h2 id={`${id}-title`} className="type-display text-2xl">
          {title}
        </h2>
        <div className="mt-2 max-w-[62ch] text-pretty text-muted-foreground [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-foreground">
          {task}
        </div>
      </div>

      <div>
        <div className="mb-2 flex min-h-control-sm items-center justify-between gap-4 text-sm">
          <label htmlFor={`${id}-code`} className={cn('font-medium', filename && 'font-mono font-normal')}>
            {filename ?? 'Your code'}
          </label>
          {code !== starter && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                change(starter)
                setResult(null)
              }}
            >
              Start over
            </Button>
          )}
        </div>
        <CodeEditor
          id={`${id}-code`}
          aria-describedby={`${id}-keys`}
          value={code}
          onValueChange={change}
          onRun={start}
          badLine={stale ? undefined : result?.error?.line}
          indent={indent}
        />
        <p id={`${id}-keys`} className="mt-2 text-muted-foreground text-sm pointer-coarse:sr-only">
          Tab moves the line in. Press Escape first to leave the box with Tab.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={start} loading={busy} variant={solved && after ? 'secondary' : 'primary'}>
          Run and check
        </Button>
        {!solved && shownHints < hints.length && (
          <Button variant="ghost" onClick={() => setShownHints(shownHints + 1)}>
            {shownHints === 0 ? 'Show a hint' : 'Show the next hint'}
          </Button>
        )}
        {!solved && !showSolution && solution && fails >= solutionAfter && (
          <Button variant="ghost" onClick={() => setShowSolution(true)}>
            Show a solution
          </Button>
        )}
      </div>

      {shownHints > 0 && !solved && (
        <ol aria-label="Hints" aria-live="polite" className="grid gap-3 border-l-2 pl-4">
          {hints.slice(0, shownHints).map((hint, i) => (
            <li key={i} className="flex max-w-[60ch] gap-2.5 text-sm">
              <LightbulbIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span>
                <span className="sr-only">
                  Hint {i + 1} of {hints.length}:{' '}
                </span>
                {hint}
              </span>
            </li>
          ))}
        </ol>
      )}

      <div aria-live="polite" className="empty:hidden">
        {result && (
          <div className={cn('transition-opacity duration-quick', stale && 'opacity-60')}>
            <p className="font-semibold">
              {result.error
                ? 'The code did not get to the end.'
                : solved
                  ? fails === 0
                    ? 'All of it works, on the first run.'
                    : 'All of it works now.'
                  : passed === 0
                    ? 'It runs, but the answers are not right yet.'
                    : `${passed} of ${checks.length} are right.`}
              {stale && (
                <span className="font-normal text-muted-foreground"> From before your last change.</span>
              )}
            </p>
            {result.error && (
              <p className="mt-2 flex max-w-[62ch] gap-2.5 text-sm">
                <WarningIcon className="mt-0.5 size-4 shrink-0 text-destructive-text" aria-hidden />
                <span>
                  {result.error.line && <span className="font-medium">Line {result.error.line}: </span>}
                  {result.error.say}
                </span>
              </p>
            )}
            {checks.length > 0 && (
              <ul className="mt-3 divide-y border-y text-sm">
                {checks.map((check) => (
                  <li key={check.say} className="flex gap-2.5 py-2.5">
                    {check.pass ? (
                      <CheckIcon
                        weight="bold"
                        className="mt-0.5 size-4 shrink-0 text-success-text"
                        aria-hidden
                      />
                    ) : (
                      <XIcon
                        weight="bold"
                        className="mt-0.5 size-4 shrink-0 text-destructive-text"
                        aria-hidden
                      />
                    )}
                    <div className="min-w-0 break-words">
                      <span className="sr-only">{check.pass ? 'Right: ' : 'Not yet: '}</span>
                      <span className={cn(check.pass && 'text-muted-foreground')}>{check.say}</span>
                      {!check.pass && check.got && <p className="mt-0.5 font-medium">{check.got}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {(showSolution || solved) && (explanation || (showSolution && solution)) && (
        <div className="grid gap-3">
          {showSolution && solution && (
            <>
              <p className="font-semibold">One way to do it</p>
              <CodeBlock code={solution} />
            </>
          )}
          {explanation && <div className="max-w-[62ch] text-muted-foreground text-sm">{explanation}</div>}
        </div>
      )}
      {solved && after && <div>{after}</div>}
    </section>
  )
}
