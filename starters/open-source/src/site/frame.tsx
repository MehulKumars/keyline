import type { ReactNode } from 'react'
import { useLocation } from 'react-router'
import { SiteFooter } from '@/components/blocks/site-footer'
import { SiteHeader } from '@/components/blocks/site-header'
import { ThemeToggle } from '@/components/motion/theme-toggle'
import { footer, nav, site } from '../content'
import { Brand } from './brand'

/** Header and footer around the pages that are not docs. */
export function Frame({
  title,
  closing,
  children,
}: {
  title?: string
  closing?: string
  children: ReactNode
}) {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-dvh flex-col">
      <title>{title ? `${title} | ${site.name}` : site.name}</title>
      <SiteHeader
        sticky
        logo={<Brand />}
        homeLabel={`${site.name}, front page`}
        links={[
          ...nav.map((l) => ({ ...l, current: pathname === l.href })),
          { label: 'Source code', href: site.source },
        ]}
        extra={<ThemeToggle />}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        closing={closing}
        links={[...nav, { label: 'Source code', href: site.source, external: true }]}
        note={footer.note}
      />
    </div>
  )
}
