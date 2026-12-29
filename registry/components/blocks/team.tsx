import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface Person {
  name: string
  role: string
  /** What they do here, and what to ask them. One or two sentences. */
  about?: ReactNode
  /** A real photo, square. */
  picture?: ReactNode
  /** One way to reach them. */
  contact?: { label: string; href: string }
}

export interface TeamProps {
  title: string
  intro?: ReactNode
  people: Person[]
  className?: string
}

export function Team({ title, intro, people, className }: TeamProps) {
  const pictures = people.some((p) => p.picture)
  return (
    <section
      data-slot="team"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-20 sm:px-6 sm:py-28', className)}
    >
      <div className="grid gap-x-16 gap-y-3 md:grid-cols-2">
        <h2 className="type-display max-w-[16ch] text-4xl">{title}</h2>
        {intro && <div className="max-w-[48ch] self-end text-muted-foreground">{intro}</div>}
      </div>
      <ul className="mt-10 border-t">
        {people.map((p) => (
          <li key={p.name} className="grid gap-x-16 gap-y-4 border-b py-7 md:grid-cols-2">
            <div className="flex gap-5 sm:gap-7">
              {pictures && <div className="shrink-0 *:size-16 *:rounded-lg sm:*:size-20">{p.picture}</div>}
              <div className="min-w-0">
                <h3 className="type-display text-3xl">{p.name}</h3>
                <p className="mt-1 text-muted-foreground">{p.role}</p>
              </div>
            </div>
            <div className="grid max-w-[48ch] content-start justify-items-start gap-2 md:pt-1.5">
              {p.about && <div>{p.about}</div>}
              {p.contact && (
                <a
                  href={p.contact.href}
                  className="hit-area rounded-xs text-brand-text underline decoration-brand-line underline-offset-4 transition-colors duration-quick hover:decoration-current"
                >
                  {p.contact.label}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
