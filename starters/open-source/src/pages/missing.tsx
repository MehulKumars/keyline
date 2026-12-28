import { useLocation } from 'react-router'
import { MissingPage } from '@/components/blocks/missing-page'
import { Link } from '@/components/ui/link'
import { docs, missing, nav } from '../content'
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
          home={{ label: 'Go to the front page', href: '/' }}
          pages={[
            ...nav,
            ...docs.flatMap((group) => group.pages.slice(1)).map((p) => ({ label: p.title, href: p.href })),
          ]}
          report={<Link href={missing.reportHref}>{missing.report}</Link>}
        />
      </div>
    </Frame>
  )
}
