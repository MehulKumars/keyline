import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { SiteFooter } from '@/components/blocks/site-footer'
import { SiteHeader } from '@/components/blocks/site-header'
import { ThemeToggle } from '@/components/motion/theme-toggle'
import { intro, nav, site } from '../content'

export function Frame({ title, children }: { title?: string; children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-dvh flex-col">
      <title>{title ? `${title} | ${site.name}` : site.name}</title>
      <div className="print:hidden">
        <SiteHeader
          logo={<span className="type-display text-xl">{site.name}</span>}
          homeLabel={`${site.name}, front page`}
          links={nav.map((l) => ({
            ...l,
            current: l.href === '/' ? pathname === '/' || pathname.startsWith('/work/') : pathname === l.href,
          }))}
          extra={<ThemeToggle />}
        />
      </div>
      <main className="flex-1">{children}</main>
      <div className="print:hidden">
        <SiteFooter links={[...nav, ...intro.links.map((l) => ({ ...l, external: true }))]} />
      </div>
    </div>
  )
}
