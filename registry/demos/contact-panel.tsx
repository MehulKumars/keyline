import { ContactPanel } from '@/components/blocks/contact-panel'

/** The clock shows the real time there. */
export function WriteToMe() {
  return (
    <div className="px-4 py-16 sm:px-6">
      <ContactPanel
        title="Got a list on a door that should be something better?"
        email="noor@example.com"
        note="Tell me what the list is for and who writes on it. I answer within two days."
        timeZone="Europe/Oslo"
        channels={[
          { label: 'GitHub', handle: 'noorh', href: '#github', use: 'for bugs' },
          { label: 'Signal', handle: 'noor.42', href: '#signal', use: 'for a quick question' },
          {
            label: 'Mastodon',
            handle: '@noor@example.social',
            href: '#mastodon',
            use: 'for pictures of doors',
          },
        ]}
      />
    </div>
  )
}
