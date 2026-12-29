import type { ReactNode } from 'react'
import { Link } from '@/components/ui/link'
import { cn } from '@/lib/cn'

export interface FooterLink {
  label: string
  href: string
  external?: boolean
}

export interface SiteFooterProps {
  /** The last thing people read. Text is set large and quiet. Pass a node to place your mark instead. */
  closing?: ReactNode
  /** Only links to pages that exist. */
  links: FooterLink[]
  /** Who made it, the licence, an address. */
  note?: ReactNode
  className?: string
}

export function SiteFooter({ closing, links, note, className }: SiteFooterProps) {
  return (
    <footer data-slot="site-footer" className={cn('w-full border-t', className)}>
      <div
        className={cn(
          'mx-auto grid w-full max-w-[var(--page-width,72rem)] gap-x-16 px-4 sm:px-6',
          closing
            ? 'gap-y-14 pt-14 pb-8 sm:pt-20 md:grid-cols-[minmax(0,1fr)_auto]'
            : // Nothing large to say: the note and the links share one line, like a colophon.
              'gap-y-5 py-10 md:grid-cols-[auto_minmax(0,1fr)] md:items-baseline',
        )}
      >
        {closing &&
          (typeof closing === 'string' ? (
            <p className="type-display max-w-[18ch] text-balance text-5xl text-muted-foreground">{closing}</p>
          ) : (
            <div className="min-w-0">{closing}</div>
          ))}
        <nav aria-label="Footer" className={cn(!closing && note && 'md:justify-self-end')}>
          <ul className={cn('flex flex-wrap gap-x-6 text-sm', closing && 'md:min-w-36 md:flex-col')}>
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  external={l.external}
                  variant="quiet"
                  className="inline-block py-1.5 text-foreground pointer-coarse:py-3"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {note && (
          <div className={cn('text-muted-foreground text-sm', closing ? 'md:col-span-2' : 'md:order-first')}>
            {note}
          </div>
        )}
      </div>
    </footer>
  )
}
