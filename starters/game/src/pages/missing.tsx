import { useLocation } from 'react-router'
import { MissingPage } from '@/components/blocks/missing-page'
import { devlog, missing, nav, site } from '../content'
import { Frame } from '../site/frame'

export function Missing() {
  const { pathname } = useLocation()
  return (
    <Frame title={missing.title}>
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 lg:py-28">
        <MissingPage
          className="mx-0 max-w-none"
          title={missing.title}
          path={pathname}
          home={{ label: `Back to ${site.name}`, href: '/' }}
          pages={[...nav, ...devlog.entries.map((e) => ({ label: e.title, href: `/devlog/${e.slug}` }))]}
        />
      </div>
    </Frame>
  )
}
