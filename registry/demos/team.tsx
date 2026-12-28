import { Team } from '@/components/blocks/team'
import { Avatar } from '@/components/ui/avatar'

const square = 'rounded-lg *:rounded-none'

export function BoatYard() {
  return (
    <Team
      title="Three people and a slip"
      intro="Whoever comes to look at your boat also does the work, and is the one who picks up the phone."
      people={[
        {
          name: 'Pim Aldous',
          role: 'Hulls and keels',
          about:
            'Has replaced most of the planks in this harbour at least once. Ask him about rot, and about when to leave it alone.',
          contact: { label: 'Call Pim at the slip', href: 'tel:+440000000001' },
          picture: <Avatar name="Pim Aldous" size="lg" className={square} />,
        },
        {
          name: 'Marta Oake',
          role: 'Masts, rigging and the bills',
          about: 'Splices, varnishes and answers email in the evening. Ask her what it will cost.',
          contact: { label: 'Write to Marta', href: 'mailto:marta@example.com' },
          picture: <Avatar name="Marta Oake" size="lg" className={square} />,
        },
        {
          name: 'Jory Penrose',
          role: 'Engines',
          about: 'Here on Tuesdays and Thursdays. Bring the serial number and a photo of the leak.',
          picture: <Avatar name="Jory Penrose" size="lg" className={square} />,
        },
      ]}
    />
  )
}
