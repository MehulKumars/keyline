'use client'

import { ArrowElbowDownLeftIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { cn } from '@/lib/cn'

export interface CodeBlockProps extends Omit<ComponentProps<'figure'>, 'children'> {
  /** The plain source. It is what gets copied, and what is shown without children. */
  code: string
  filename?: string
  /** Line numbers to mark, starting at 1. For plain text; highlighted children set data-highlighted. */
  highlight?: number[]
  /** Starts with long lines wrapped. */
  defaultWrap?: boolean
  /** Already highlighted markup, for example from Shiki. Replaces the plain lines. */
  children?: ReactNode
}

export function CodeBlock({
  code,
  filename,
  highlight = [],
  defaultWrap = false,
  children,
  className,
  ...props
}: CodeBlockProps) {
  const [wrap, setWrap] = useState(defaultWrap)
  const marked = new Set(highlight)
  return (
    <figure
      data-slot="code-block"
      className={cn(
        'relative w-full min-w-0 overflow-hidden rounded-lg border border-border bg-sunken',
        className,
      )}
      {...props}
    >
      <figcaption
        className={cn(
          'flex items-center gap-1',
          filename ? 'border-border border-b py-1.5 pr-1.5 pl-4' : 'absolute top-1.5 right-1.5',
        )}
      >
        <span className="min-w-0 flex-1 truncate font-mono text-muted-foreground text-xs" title={filename}>
          {filename}
        </span>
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
        <CopyButton value={code} label={filename ? `Copy ${filename}` : 'Copy code'} />
      </figcaption>
      <pre
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
        tabIndex={0}
        className={cn(
          'overflow-x-auto py-3 font-mono text-sm -outline-offset-2',
          wrap && 'wrap-break-word whitespace-pre-wrap',
          // Without a filename the buttons sit beside the first line.
          !filename && 'mr-20',
        )}
      >
        {/* The column may be narrower than its longest word. Otherwise wrapped lines still run out of the box. */}
        <code
          className={cn(
            'grid [&_[data-highlighted]]:bg-brand-soft',
            wrap ? 'grid-cols-[minmax(0,1fr)]' : 'min-w-max',
          )}
        >
          {children ??
            code
              .replace(/\n$/, '')
              .split('\n')
              .map((line, i) => (
                <span key={i} data-highlighted={marked.has(i + 1) || undefined} className="px-4">
                  {line || ' '}
                </span>
              ))}
        </code>
      </pre>
    </figure>
  )
}
