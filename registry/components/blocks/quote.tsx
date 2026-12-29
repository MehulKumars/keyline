import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface QuoteProps {
  /** Their words, without quotation marks. Under 40 words. */
  children: string
  name: string
  /** Who they are to the reader: what they do and with what. */
  about?: string
  /** An Avatar or a real photo. */
  picture?: ReactNode
  /** Where they said it. */
  source?: string
  className?: string
}

export function Quote({ children, name, about, picture, source, className }: QuoteProps) {
  return (
    <section
      data-slot="quote"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-24 sm:px-6 sm:py-32', className)}
    >
      <figure className="grid gap-x-16 gap-y-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <figcaption className="grid content-start gap-3 max-lg:order-last lg:pt-2.5">
          {picture}
          <div className="text-sm">
            <p className="font-semibold">
              {source ? (
                <a
                  href={source}
                  className="rounded-xs underline decoration-border-strong underline-offset-4 transition-colors duration-quick hover:decoration-current"
                >
                  {name}
                </a>
              ) : (
                name
              )}
            </p>
            {about && <p className="text-muted-foreground">{about}</p>}
          </div>
        </figcaption>
        <blockquote cite={source} className="type-display max-w-[28ch] text-pretty text-5xl">
          {/* The mark hangs outside, so the first letters line up with the lines below. */}
          <p className="before:absolute before:-translate-x-full before:content-['“'] after:content-['”']">
            {children}
          </p>
        </blockquote>
      </figure>
    </section>
  )
}
