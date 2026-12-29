import { cn } from '@/lib/cn'

/** Two hands on one baton: the piece that is let go and the piece that is taken. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-6 shrink-0', className)}>
      <g transform="rotate(-38 12 12)">
        <rect x="0.5" y="8.75" width="12" height="6.5" rx="3.25" fill="var(--p-ember)" />
        <rect x="13" y="8.75" width="10.5" height="6.5" rx="3.25" fill="currentColor" />
      </g>
    </svg>
  )
}
