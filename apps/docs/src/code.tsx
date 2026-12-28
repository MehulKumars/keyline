import { ChatTextIcon, CheckIcon } from '@phosphor-icons/react'
import { Fragment, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { CopyButton } from '@/components/ui/copy-button'
import { cn } from '@/lib/cn'
import type { Lang, Line } from './lib/highlight'
import { useNear } from './lib/hooks'

/** One line to paste in a terminal. */
export function Command({ children, className }: { children: string; className?: string }) {
  return (
    <div
      className={cn(
        'flex min-h-control-lg max-w-full items-center gap-2 rounded-md bg-muted py-1 pr-1.5 pl-4',
        className,
      )}
    >
      {/* On a phone it breaks onto a second line, so the end is never out of sight. */}
      <code className="no-scrollbar wrap-anywhere min-w-0 flex-1 font-mono text-sm sm:overflow-x-auto sm:whitespace-nowrap">
        {children.split(/(?<=\/)/).map((bit, i) => (
          <Fragment key={i}>
            {i > 0 && <wbr />}
            {bit}
          </Fragment>
        ))}
      </code>
      <CopyButton value={children} label="Copy the command" />
    </div>
  )
}

/** Copies a sentence for an AI agent. The words change in place, so the button keeps its size. */
export function CopyPrompt({ children }: { children: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    const done = await navigator.clipboard.writeText(children).then(
      () => true,
      () => false,
    )
    setState(done ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), 1800)
  }
  return (
    <>
      <Button variant="outline" size="lg" title={children} onClick={copy} className="rounded-md text-sm">
        {state === 'copied' ? <CheckIcon className="text-success-text" /> : <ChatTextIcon />}
        <span className="grid justify-items-start *:col-start-1 *:row-start-1">
          <span className={state === 'idle' ? undefined : 'invisible'}>Copy prompt</span>
          <span aria-hidden="true" className={state === 'idle' ? 'invisible' : undefined}>
            {state === 'failed' ? 'Not allowed' : 'Copied'}
          </span>
        </span>
      </Button>
      <span role="status" className="sr-only">
        {state === 'copied' ? 'Prompt copied' : state === 'failed' ? 'The browser did not allow copying' : ''}
      </span>
    </>
  )
}

/** Code with highlighting that arrives after the text, so there is always something to read. */
export function Code({
  code,
  lang = 'tsx',
  className,
  name,
}: {
  code: string
  /** `text` is shown as it is, such as a command. */
  lang?: Lang | 'text'
  className?: string
  name?: string
}) {
  const [lines, setLines] = useState<Line[] | null>(null)
  const box = useRef<HTMLElement>(null)
  const near = useNear(box)
  useEffect(() => {
    let live = true
    setLines(null)
    if (lang === 'text' || !near) return
    import('./lib/highlight')
      .then((m) => m.highlight(code.trimEnd(), lang))
      .then((next) => live && setLines(next))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [code, lang, near])
  return (
    <CodeBlock ref={box} code={code} filename={name} className={className}>
      {lines?.map((line, i) => (
        <span key={i} className="px-4">
          {line.length
            ? line.map((t, j) => (
                <span key={j} style={{ color: t.color }}>
                  {t.content}
                </span>
              ))
            : ' '}
        </span>
      ))}
    </CodeBlock>
  )
}

/** A long file, folded to its first lines until asked for. */
export function LongCode({ code, name, lang }: { code: string; name: string; lang?: Lang }) {
  const count = code.trimEnd().split('\n').length
  const [open, setOpen] = useState(count <= 32)
  return (
    <div className="relative">
      <Code code={code} name={name} lang={lang} className={open ? undefined : 'max-h-96'} />
      {!open && (
        <div className="absolute inset-x-px bottom-px flex justify-center rounded-b-lg bg-linear-to-t from-40% from-sunken to-transparent pt-20 pb-5">
          <Button variant="outline" onClick={() => setOpen(true)}>
            Show all {count} lines
          </Button>
        </div>
      )}
    </div>
  )
}
