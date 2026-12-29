import { MoonIcon, SunIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { AnnouncementBar } from '@/components/blocks/announcement-bar'
import { SiteFooter } from '@/components/blocks/site-footer'
import { SiteHeader } from '@/components/blocks/site-header'
import { Button } from '@/components/ui/button'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useTheme } from '@/hooks/use-theme'
import { Mark } from '../mark'

export const at = (path: string) => `${import.meta.env.BASE_URL}${path}`
const KEYLINE = 'https://github.com/MehulKumars/keyline'

export const OpenApp = ({ children = 'Open the app', size }: { children?: ReactNode; size?: 'lg' }) => (
  <Button size={size} nativeButton={false} render={<a href={at('app/')}>{children}</a>} />
)

export function Frame({ page, children }: { page: 'home' | 'prices' | 'news'; children: ReactNode }) {
  const { dark, setMode } = useTheme()
  return (
    <TooltipProvider>
      <AnnouncementBar link={{ label: 'See Keyline', href: KEYLINE }}>
        Baton is a sample product made with the Keyline design system. The app works, the company does not
        exist.
      </AnnouncementBar>
      <SiteHeader
        sticky
        className="[&>div]:max-w-7xl"
        home={at('')}
        homeLabel="Baton, start page"
        logo={
          <span className="flex items-center gap-2.5">
            <Mark className="size-7" />
            <span className="wide font-semibold text-lg tracking-tight">Baton</span>
          </span>
        }
        links={[
          { label: 'How it works', href: `${at('')}#passing` },
          { label: 'Keyboard', href: `${at('')}#keyboard` },
          { label: 'Prices', href: at('prices/'), current: page === 'prices' },
          { label: 'What is new', href: at('news/'), current: page === 'news' },
        ]}
        extra={
          <Button
            variant="ghost"
            size="icon"
            aria-label={dark ? 'Light mode' : 'Dark mode'}
            onClick={() => setMode(dark ? 'light' : 'dark')}
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </Button>
        }
        action={<OpenApp />}
      />
      <main>{children}</main>
      <SiteFooter
        className="[&>div]:max-w-7xl"
        links={[
          { label: 'The app', href: at('app/') },
          { label: 'Prices', href: at('prices/') },
          { label: 'What is new', href: at('news/') },
          { label: 'Source code', href: `${KEYLINE}/tree/main/apps/baton`, external: true },
          { label: 'Keyline', href: 'https://mehulkumars.github.io/keyline/', external: true },
        ]}
        note="A sample product. Nothing here is for sale, and Skerry, its people and its ferries are made up."
      />
    </TooltipProvider>
  )
}
