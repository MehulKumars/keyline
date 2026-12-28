import { ThemeToggle } from '@/components/motion/theme-toggle'

/** It belongs in a corner of the header or in settings, and nowhere else. */
export function InHeader() {
  return (
    <header className="flex h-14 items-center justify-between border-border border-b px-4">
      <span className="font-semibold">Tidebook</span>
      <nav className="flex items-center gap-4 text-sm">
        <span>Harbours</span>
        <span>Log</span>
        <ThemeToggle />
      </nav>
    </header>
  )
}
