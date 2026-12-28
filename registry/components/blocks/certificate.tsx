import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface CertificateProps extends Omit<ComponentProps<'article'>, 'title'> {
  /** Who gives it. A name, or your logo. */
  issuer: ReactNode
  /** Who earned it, as they write it. */
  person: string
  course: string
  /** What was built or shown, each one checkable. Two to four. */
  shown: string[]
  /** The day it was finished, as 2026-12-18. */
  date: string
  locale?: string
  /** The number, and the address where anyone can look it up. */
  check: { id: string; url: string }
  /** The person who looked at the work. */
  signed?: { name: string; role: string; signature?: ReactNode }
  /** Buttons above the sheet, such as print. They do not print. */
  actions?: ReactNode
}

/** A certificate that fills one sheet of A4, across. `window.print()` in an action is all it needs. */
export function Certificate({
  issuer,
  person,
  course,
  shown,
  date,
  locale = 'en',
  check,
  signed,
  actions,
  className,
  ...props
}: CertificateProps) {
  // Noon, so no time zone can move it to the day before.
  const day = new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(`${date}T12:00:00`))
  return (
    <div className="@container w-full min-w-0">
      <style href="kl-certificate" precedence="default">
        {'@page{size:A4 landscape;margin:12mm}'}
      </style>
      {actions && <div className="mb-5 flex flex-wrap gap-2 print:hidden">{actions}</div>}
      <article
        data-slot="certificate"
        aria-label={`Certificate for ${person}: ${course}`}
        className={cn(
          'bg-card p-3 text-card-foreground shadow-sm @3xl:aspect-[297/210] @3xl:p-5',
          'print:aspect-auto print:h-[180mm] print:break-inside-avoid print:bg-transparent print:p-0 print:text-foreground print:shadow-none print:[color-scheme:light]',
          'print:[--background:Canvas] print:[--border-strong:CanvasText] print:[--foreground:CanvasText] print:[--muted-foreground:color-mix(in_oklab,CanvasText_72%,Canvas)]',
          className,
        )}
        {...props}
      >
        <div className="h-full border border-border-strong p-1">
          <div className="flex h-full flex-col justify-between gap-10 border border-border-strong px-5 py-7 @3xl:px-14 @3xl:py-12 print:px-14 print:py-10">
            <header className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
              <div className="font-semibold">{issuer}</div>
              <time dateTime={date} className="text-muted-foreground text-sm">
                {day}
              </time>
            </header>

            <div>
              <h2 className="type-display text-balance break-words text-4xl @3xl:text-6xl print:text-6xl">
                {person}
              </h2>
              <p className="mt-4 max-w-[46ch] text-pretty text-lg">
                has finished the course <strong className="font-semibold">{course}</strong> and showed it with
                this work:
              </p>
              <ul className="mt-4 grid max-w-[64ch] gap-1.5">
                {shown.map((line) => (
                  <li key={line} className="flex gap-3">
                    <span aria-hidden className="mt-[0.75em] w-4 shrink-0 border-foreground border-t" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <footer className="flex flex-wrap items-end justify-between gap-x-10 gap-y-8 text-sm">
              {signed && (
                <div className="min-w-56">
                  <div className="flex h-12 items-end pb-1">{signed.signature}</div>
                  <div className="border-border-strong border-t pt-2">
                    <p className="font-medium">{signed.name}</p>
                    <p className="text-muted-foreground">{signed.role}</p>
                  </div>
                </div>
              )}
              <div className="min-w-0 @3xl:text-right print:text-right">
                <p className="font-mono">{check.id}</p>
                <p className="break-all text-muted-foreground">
                  Check it at <a href={`https://${check.url}`}>{check.url}</a>
                </p>
              </div>
            </footer>
          </div>
        </div>
      </article>
    </div>
  )
}
