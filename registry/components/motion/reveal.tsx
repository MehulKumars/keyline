import type { ComponentProps, CSSProperties, ElementType } from 'react'
import { cn } from '@/lib/cn'

/*
 * CSS only, through @starting-style. The words are in the page from the first byte: without JavaScript,
 * in an older browser or for a crawler the text is simply there.
 */
const rising = /* @__PURE__ */ cn(
  'transition-[opacity,translate] duration-600 ease-out delay-(--after)',
  'starting:translate-y-[0.45em] starting:opacity-0 motion-reduce:starting:translate-y-0',
)

export interface RevealTextProps extends Omit<ComponentProps<'span'>, 'children'> {
  children: string
  as?: ElementType
  /** Milliseconds between words. The whole thing never takes longer than about a second. */
  step?: number
  /** Milliseconds before the first word. */
  delay?: number
}

/** A headline whose words rise into place one after another, once. */
export function RevealText({
  children,
  as: Tag = 'span',
  step = 45,
  delay = 0,
  className,
  ...props
}: RevealTextProps) {
  const words = children.split(' ')
  const pace = Math.min(step, 420 / words.length)
  return (
    <Tag data-slot="reveal-text" className={cn(className)} {...props}>
      {words.map((word, i) => (
        <span key={i}>
          <span
            className={cn('inline-block', rising)}
            style={{ '--after': `${Math.round(delay + i * pace)}ms` } as CSSProperties}
          >
            {word}
          </span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </Tag>
  )
}

export interface RevealProps extends ComponentProps<'div'> {
  /** Milliseconds before it starts. Use it to follow a RevealText. */
  delay?: number
}

/** One block that rises into place, once. For what follows the headline: the sentence, the buttons, the picture. */
export function Reveal({ delay = 0, className, style, ...props }: RevealProps) {
  return (
    <div
      data-slot="reveal"
      className={cn(rising, 'starting:translate-y-2', className)}
      style={{ '--after': `${delay}ms`, ...style } as CSSProperties}
      {...props}
    />
  )
}
