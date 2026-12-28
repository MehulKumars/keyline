import { type PlatformLink, PlatformLinks } from '@/components/blocks/platform-links'

const links: PlatformLink[] = [
  { label: 'Wishlist on Steam', href: '#steam', icon: 'steam', note: 'Windows and Linux' },
  { label: 'Play the demo', href: '#demo', icon: 'download', note: '25 minutes, 900 MB' },
  { label: 'Get it on Google Play', href: '#play', icon: 'google-play', note: 'Android 12 or later' },
]

/** In a row, for the top of a page. The first is the one that matters. */
export function Row() {
  return (
    <div className="px-4 py-12 sm:px-6">
      <PlatformLinks links={links.slice(0, 2)} />
    </div>
  )
}

/** As a list with what each one needs, for the end. */
export function List() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PlatformLinks links={links} layout="list" />
    </div>
  )
}
