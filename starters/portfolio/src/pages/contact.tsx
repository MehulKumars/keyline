import { ContactPanel } from '@/components/blocks/contact-panel'
import { contact, site } from '../content'
import { Frame } from '../site/frame'

export function Contact() {
  return (
    <Frame title="Contact">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-28">
        <ContactPanel {...contact} email={site.email} />
      </div>
    </Frame>
  )
}
