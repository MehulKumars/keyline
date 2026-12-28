import { useLocation } from 'react-router'
import { MissingPage } from '@/components/blocks/missing-page'
import { Link } from '@/components/ui/link'
import { missing, nav, projects, site } from '../content'
import { Frame } from '../site/frame'

export function Missing() {
  const { pathname } = useLocation()
  return (
    <Frame title={missing.title}>
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <MissingPage
          className="mx-0 max-w-none"
          title={missing.title}
          path={pathname}
          home={{ label: 'See the work', href: '/' }}
          pages={[...nav.slice(1), ...projects.map((p) => ({ label: p.name, href: `/work/${p.slug}` }))]}
          report={<Link href={`mailto:${site.email}`}>Tell me which link brought you here</Link>}
        />
      </div>
    </Frame>
  )
}
