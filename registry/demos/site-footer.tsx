import { SiteFooter } from '@/components/blocks/site-footer'

export function ClosingLine() {
  return (
    <SiteFooter
      closing="Play as loud as you like. The trains started it."
      links={[
        { label: 'Rooms', href: '#rooms' },
        { label: 'Prices', href: '#prices' },
        { label: 'House rules', href: '#rules' },
        { label: 'Find us', href: '#find-us' },
      ]}
      note="Low Door, arch 14, Tannery Road. The bell does not work, so call the desk."
    />
  )
}

/** Instead of a line: the name, as large as the page is wide. */
export function WithMark() {
  return (
    <SiteFooter
      closing={
        <div className="@container">
          <p className="type-display text-[length:24cqw] leading-none">Lastrun</p>
        </div>
      }
      links={[
        { label: 'Documentation', href: '#docs' },
        { label: 'Changelog', href: '#changelog' },
        { label: 'Source code', href: 'https://example.com/lastrun', external: true },
      ]}
      note="MIT licence. Runs on your own server and sends nothing home."
    />
  )
}
