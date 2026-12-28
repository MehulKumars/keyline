import { AnnouncementBar } from '@/components/blocks/announcement-bar'
import { SiteHeader } from '@/components/blocks/site-header'
import { ThemeToggle } from '@/components/motion/theme-toggle'
import { buttonVariants } from '@/components/ui/button'

const links = [
  { label: 'Rooms', href: '#rooms', current: true },
  { label: 'Prices', href: '#prices' },
  { label: 'Gear list', href: '#gear' },
  { label: 'Find us', href: '#find-us' },
]

const Logo = () => (
  <span className="flex items-center gap-2.5 font-semibold text-lg">
    <svg viewBox="0 0 20 24" aria-hidden="true" className="h-6">
      <path d="M1 23V4a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v19Z" className="fill-foreground" />
      <path d="M7 23v-9h9v9Z" className="fill-background" />
    </svg>
    Low Door
  </span>
)

const book = (
  <a href="#book" className={buttonVariants({ size: 'md' })}>
    Book a room
  </a>
)

/** Scroll inside the box: the line under the bar appears once the page has moved. */
export function WhileScrolling() {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable with the keyboard
    <section aria-label="Page preview" tabIndex={0} className="h-[30rem] overflow-y-auto overscroll-contain">
      <AnnouncementBar link={{ label: 'See the opening hours', href: '#hours' }}>
        We are open until 1am on weekdays from February.
      </AnnouncementBar>
      <SiteHeader logo={<Logo />} homeLabel="Low Door, home" links={links} action={book} sticky />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-14 pb-40 sm:px-6">
        <h1 className="type-display max-w-[18ch] text-5xl">Four rehearsal rooms under the railway</h1>
        <p className="max-w-[60ch] text-lg text-muted-foreground">
          Every room has a drum kit, two guitar amps, a bass amp and a small PA. Bring cymbals, sticks and
          leads. The door code arrives by text an hour before you start.
        </p>
        <p className="max-w-[60ch] text-lg text-muted-foreground">
          Trains pass overhead until about midnight. You will not hear them once you start playing, but tell
          us if you plan to record.
        </p>
      </div>
    </section>
  )
}

/** A toggle and two words. On a phone the toggle moves into the menu and the button gets smaller. */
export function WithExtras() {
  return (
    <SiteHeader
      logo={<Logo />}
      homeLabel="Low Door, home"
      links={links}
      extra={<ThemeToggle />}
      action={book}
    />
  )
}

export function OnThePage() {
  return (
    <SiteHeader
      logo={<Logo />}
      homeLabel="Low Door, home"
      links={links.map((l) => ({ ...l, current: false }))}
      action={book}
    />
  )
}
