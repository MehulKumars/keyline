'use client'

import { type ComponentProps, useLayoutEffect, useRef } from 'react'
import { cn } from '@/lib/cn'

/**
 * Follows the height of what is inside. The box is `auto` whenever it is at rest, so it never lags behind
 * a window resize, and focus rings are only clipped while it moves.
 */
export function AutoHeight({ className, children, ...props }: ComponentProps<'div'>) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const box = outer.current
    const content = inner.current
    if (!box || !content) return
    let height = content.offsetHeight
    let width = content.offsetWidth

    const rest = () => {
      box.style.height = ''
      box.style.overflow = ''
    }
    const observer = new ResizeObserver(() => {
      const from = box.style.height ? box.getBoundingClientRect().height : height
      const reflowed = content.offsetWidth !== width
      width = content.offsetWidth
      if (content.offsetHeight === height) return
      height = content.offsetHeight
      if (reflowed || matchMedia('(prefers-reduced-motion: reduce)').matches) return rest()
      box.style.overflow = 'clip'
      box.style.height = `${from}px`
      box.getBoundingClientRect()
      box.style.height = `${height}px`
    })
    const ended = (e: TransitionEvent) => e.target === box && e.propertyName === 'height' && rest()
    observer.observe(content)
    box.addEventListener('transitionend', ended)
    return () => {
      observer.disconnect()
      box.removeEventListener('transitionend', ended)
      rest()
    }
  }, [])

  return (
    <div
      ref={outer}
      data-slot="auto-height"
      className={cn('transition-[height] duration-panel ease-out', className)}
      {...props}
    >
      <div ref={inner} className="flow-root">
        {children}
      </div>
    </div>
  )
}
