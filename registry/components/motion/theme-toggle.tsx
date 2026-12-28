'use client'

import { MoonIcon, SunIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { flushSync } from 'react-dom'
import { Swap } from '@/components/motion/swap'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/hooks/use-theme'

/*
 * A blind: dark is pulled down over the page, and for light the same blind goes up again.
 * Scoped to the attribute, so other view transitions in the app keep their own look.
 */
const BLIND = `
:root[data-blind]::view-transition-old(root),
:root[data-blind]::view-transition-new(root) { animation: none; mix-blend-mode: normal }
:root[data-blind=down]::view-transition-new(root) { animation: keyline-blind-down .42s var(--ease-drawer) }
:root[data-blind=up]::view-transition-old(root) { z-index: 1; animation: keyline-blind-up .42s var(--ease-drawer) both }
@keyframes keyline-blind-down { from { clip-path: inset(0 0 100% 0) } to { clip-path: inset(0) } }
@keyframes keyline-blind-up { from { clip-path: inset(0) } to { clip-path: inset(0 0 100% 0) } }`

let latest: ViewTransition | null = null

function withBlind(way: 'down' | 'up', change: () => void) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (still || !('startViewTransition' in document)) return change()
  const html = document.documentElement
  html.dataset.blind = way
  const running = document.startViewTransition(() => flushSync(change))
  latest = running
  const clean = () => {
    if (latest === running) delete html.dataset.blind
  }
  running.ready.catch(() => {})
  running.finished.then(clean, clean)
}

/** Switches between light and dark. Starts from the system setting and remembers the choice after that. */
export function ThemeToggle(props: Omit<ComponentProps<typeof Button>, 'children' | 'onClick'>) {
  const { dark, setMode } = useTheme()
  return (
    <>
      <style href="keyline-blind" precedence="default">
        {BLIND}
      </style>
      <Button
        data-slot="theme-toggle"
        variant="ghost"
        size="icon"
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={() => withBlind(dark ? 'up' : 'down', () => setMode(dark ? 'light' : 'dark'))}
        {...props}
      >
        <Swap value={dark ? 'dark' : 'light'} states={{ light: <SunIcon />, dark: <MoonIcon /> }} />
      </Button>
    </>
  )
}
