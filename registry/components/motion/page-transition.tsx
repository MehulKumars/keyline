'use client'

import type { ComponentProps, CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { cn } from '@/lib/cn'

/*
 * Everything that is not shared crossfades and comes 12px from the side it lies on. Shared pictures change
 * their crop instead of being squeezed, shared titles keep their proportions. Scoped to the attribute, so
 * other view transitions in the app keep their own look.
 */
const PAGES = `
:root[data-page-move]::view-transition { pointer-events: none }
:root[data-page-move]::view-transition-group(*) { animation-duration: .36s; animation-timing-function: var(--ease-drawer) }
:root[data-page-move]::view-transition-old(root) { animation: keyline-page-old .12s var(--ease-out) both }
:root[data-page-move]::view-transition-new(root) { animation: keyline-page-new .32s var(--ease-out) both }
:root[data-page-move=in] { --page-from: 12px }
:root[data-page-move=out] { --page-from: -12px }
:root[data-page-move]::view-transition-image-pair(.keyline-picture) { overflow: clip }
:root[data-page-move]::view-transition-old(.keyline-picture),
:root[data-page-move]::view-transition-new(.keyline-picture) { width: 100%; height: 100%; object-fit: cover }
:root[data-page-move]::view-transition-old(.keyline-title),
:root[data-page-move]::view-transition-new(.keyline-title) { width: auto; height: 100% }
@keyframes keyline-page-old { to { opacity: 0 } }
@keyframes keyline-page-new { from { opacity: 0; translate: var(--page-from, 0) 0 } }`

let latest: ViewTransition | null = null

/**
 * Wrap the change of route in this: `movePage(() => navigate('/walks/7'), 'in')`. When the change returns a
 * promise it waits for it, but the old page stands still until then, so load data first. Without browser
 * support or with reduced motion the page simply changes. A second call takes over from the first.
 * The element marked `data-page-focus` in the new page gets the focus, as after a real page load.
 */
export async function movePage(
  change: () => unknown,
  /** `in` goes deeper, `out` goes back, `side` stays on the same level. */
  way: 'in' | 'out' | 'side' = 'side',
) {
  const focus = () => document.querySelector<HTMLElement>('[data-page-focus]')?.focus({ preventScroll: true })
  const run = async () => {
    let waiting: unknown
    flushSync(() => {
      waiting = change()
    })
    await waiting
    focus()
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (still || !('startViewTransition' in document)) return run()

  const html = document.documentElement
  html.dataset.pageMove = way
  const moving = document.startViewTransition(run)
  latest = moving
  const clean = () => {
    if (latest === moving) delete html.dataset.pageMove
  }
  moving.ready.catch(() => {})
  moving.finished.then(clean, clean)
  await moving.updateCallbackDone
}

export interface PageSharedProps extends ComponentProps<'div'> {
  /** The same in both pages and only once in each, for example `walk-7-picture`. */
  name: string
  /** A picture changes its crop on the way, a title keeps its proportions. */
  as?: 'picture' | 'title'
}

/** Something both pages have. It travels from its place in the old page to its place in the new one. */
export function PageShared({ name, as = 'picture', className, style, ...props }: PageSharedProps) {
  return (
    <>
      <style href="keyline-page-transition" precedence="default">
        {PAGES}
      </style>
      <div
        data-slot="page-shared"
        // A title is only as wide as its text, or the empty rest of the line would be scaled with it.
        className={cn(as === 'title' && 'w-fit', className)}
        style={
          {
            viewTransitionName: name,
            viewTransitionClass: `keyline-${as}`,
            ...style,
          } as CSSProperties
        }
        {...props}
      />
    </>
  )
}
