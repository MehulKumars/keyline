import { CheckIcon, CopyIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import type { Lang, Line } from './lib/highlight'
import { useCopy } from './lib/hooks'

export function CopyButton({
  text,
  label = 'Copy',
  className,
}: {
  text: string
  label?: string
  className?: string
}) {
  const [copied, copy] = useCopy()
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={copied ? 'Copied' : label}
      onClick={() => copy(text)}
      className={className}
    >
      {copied ? <CheckIcon weight="bold" /> : <CopyIcon />}
    </Button>
  )
}

/** One line to paste in a terminal. The whole line copies. */
export function Command({ children, className }: { children: string; className?: string }) {
  return (
    <div
      className={cn(
        'flex min-h-control-lg max-w-full items-center gap-2 rounded-md bg-muted py-1 pr-1.5 pl-4',
        className,
      )}
    >
      <code className="no-scrollbar min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-sm">
        {children}
      </code>
      <CopyButton text={children} label="Copy the command" />
    </div>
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
  lang?: Lang | 'text'
  className?: string
  name?: ReactNode
}) {
  const [lines, setLines] = useState<Line[] | null>(null)
  useEffect(() => {
    let live = true
    setLines(null)
    if (lang === 'text') return
    import('./lib/highlight')
      .then((m) => m.highlight(code.trimEnd(), lang))
      .then((next) => live && setLines(next))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [code, lang])
  const shown: Line[] =
    lines ??
    code
      .trimEnd()
      .split('\n')
      .map((content) => [{ content }])
  return (
    <div className={cn('relative overflow-hidden rounded-xl bg-muted', className)}>
      <div className="absolute top-2 right-2 z-10 rounded-md bg-muted">
        <CopyButton text={code} label="Copy the code" />
      </div>
      {name && <p className="px-5 pt-4 font-mono text-muted-foreground text-xs">{name}</p>}
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard */}
      <pre tabIndex={0} className="overflow-x-auto p-5 font-mono text-sm leading-relaxed">
        <code className="block w-max min-w-full">
          {shown.map((line, i) => (
            <span key={i} className="block min-h-[1lh]">
              {line.map((t, j) => (
                <span key={j} style={t.color ? { color: t.color } : undefined}>
                  {t.content}
                </span>
              ))}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}

/** A long file, folded to its first lines until asked for. */
export function LongCode({ code, name, lang }: { code: string; name: ReactNode; lang?: Lang }) {
  const count = code.trimEnd().split('\n').length
  const [open, setOpen] = useState(count <= 32)
  return (
    <div className="relative">
      <Code code={code} name={name} lang={lang} className={open ? undefined : 'max-h-96'} />
      {!open && (
        <div className="absolute inset-x-0 bottom-0 flex justify-center rounded-b-xl bg-linear-to-t from-40% from-muted to-transparent pt-20 pb-5">
          <Button variant="outline" onClick={() => setOpen(true)}>
            Show all {count} lines
          </Button>
        </div>
      )}
    </div>
  )
}
