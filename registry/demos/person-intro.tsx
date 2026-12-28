import { PersonIntro } from '@/components/blocks/person-intro'

/** Free for work, with a paragraph about how. */
export function Developer() {
  return (
    <div className="px-4 py-16 sm:px-6">
      <PersonIntro
        name="Noor Haddad"
        does="builds booking and planning tools for places run by volunteers."
        availability={{ open: true, text: 'Free from February, up to four days a week' }}
        email="noor@example.com"
        links={[
          { label: 'GitHub', href: '#github' },
          { label: 'Résumé', href: '#resume' },
        ]}
        about={
          <p>
            I like problems that begin with a paper list on a door. I sit with the people who use the list,
            build the smallest thing that replaces it, and stay until nobody calls me any more.
          </p>
        }
      />
    </div>
  )
}

/** Not free, and says when. */
export function Busy() {
  return (
    <div className="px-4 py-16 sm:px-6">
      <PersonIntro
        name="Teodor Lind"
        does="draws letters for signs, boats and one bus company."
        availability={{ open: false, text: 'Booked until June 2027' }}
        email="teodor@example.com"
      />
    </div>
  )
}
