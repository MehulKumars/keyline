import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export interface PairedFeature {
  title: string
  body: ReactNode
  picture?: ReactNode
}

export interface FeaturePairProps {
  /** Leave it out when the main feature already opens the section well. */
  title?: string
  /** The feature people come for. It gets two thirds of the width and a picture. */
  main: PairedFeature & { picture: ReactNode }
  /** Two things that support it. */
  others: [PairedFeature, PairedFeature]
  className?: string
}

export function FeaturePair({ title, main, others, className }: FeaturePairProps) {
  const Head = title ? 'h3' : 'h2'
  return (
    <section
      data-slot="feature-pair"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-20 sm:px-6 sm:py-32', className)}
    >
      {title && <h2 className="type-display mb-12 max-w-[22ch] text-4xl">{title}</h2>}
      <div className="grid gap-x-14 gap-y-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-7">
          <div className="min-w-0">{main.picture}</div>
          <div className="grid gap-3">
            <Head className="type-display max-w-[26ch] text-3xl">{main.title}</Head>
            <div className="max-w-[54ch] text-lg text-muted-foreground">{main.body}</div>
          </div>
        </div>
        <div className="grid content-start gap-14 sm:max-lg:grid-cols-2 lg:content-between lg:border-l lg:pl-10">
          {others.map((o) => (
            <div key={o.title} className="grid content-start gap-4">
              {o.picture && <div className="min-w-0">{o.picture}</div>}
              <div className="grid gap-1.5">
                <h3 className="font-semibold">{o.title}</h3>
                <div className="text-muted-foreground text-sm">{o.body}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
