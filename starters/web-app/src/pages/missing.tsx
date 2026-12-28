import { useLocation } from 'react-router'
import { MissingPage } from '@/components/blocks/missing-page'
import { missing, site } from '../content'

export function Missing() {
  const { pathname } = useLocation()
  return (
    <div className="p-4 py-16 md:p-10 md:py-24">
      <title>{`${missing.title} | ${site.name}`}</title>
      <MissingPage
        title={missing.title}
        path={pathname}
        home={{ label: 'Go to today', href: '/' }}
        pages={[
          { label: 'Loans', href: '/loans' },
          { label: 'Settings', href: '/settings' },
        ]}
      />
    </div>
  )
}
