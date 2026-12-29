import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface LogoRowProps {
  /** Says what the names have to do with you: "Opens files from", "Runs on". */
  label: string
  items: {
    name: string
    /** An svg in `currentColor`, about 24px high. Without it the name is set as text. */
    logo?: ReactNode
    href?: string
  }[]
  className?: string
}

export function LogoRow({ label, items, className }: LogoRowProps) {
  return (
    <section
      data-slot="logo-row"
      aria-label={label}
      className={cn(
        'mx-auto flex w-full max-w-[var(--page-width,72rem)] flex-col gap-x-12 gap-y-4 px-4 py-10 sm:px-6 lg:flex-row lg:items-center',
        className,
      )}
    >
      <p className="shrink-0 text-muted-foreground text-sm">{label}</p>
      <ul className="flex flex-1 flex-wrap items-center gap-x-10 gap-y-3">
        {items.map((it) => {
          const face = it.logo ? (
            <>
              <span aria-hidden className="[&>svg]:h-6 [&>svg]:w-auto">
                {it.logo}
              </span>
              <span className="sr-only">{it.name}</span>
            </>
          ) : (
            it.name
          )
          return (
            <li key={it.name} className="font-semibold text-lg">
              {it.href ? (
                <a
                  href={it.href}
                  className="hit-area inline-flex items-center rounded-xs text-foreground transition-colors duration-quick hover:text-brand-text"
                >
                  {face}
                </a>
              ) : (
                face
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
