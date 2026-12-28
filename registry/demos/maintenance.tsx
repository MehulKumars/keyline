import { useState } from 'react'
import { Maintenance } from '@/components/blocks/maintenance'
import { Link } from '@/components/ui/link'

/** A planned hour, with what still works. The time is shown in the reader’s own zone. */
export function PlannedHour() {
  const [until] = useState(() => new Date(Date.now() + 47 * 60_000))
  return (
    <div className="px-4 py-20 sm:px-6">
      <Maintenance
        title="We are moving the booking calendar to a larger machine"
        until={until}
        works={['Opening the door with your code', 'Bookings you already have']}
        stopped={['Making and changing bookings', 'Sending invoices']}
        contact={
          <>
            Locked out right now? <Link href="tel:+4755000000">Call the house, 55 00 00 00</Link>
          </>
        }
      >
        <p>
          If you were in the middle of a booking, it is not made yet. Please do it again when we are back.
        </p>
      </Maintenance>
    </div>
  )
}

/** When nobody knows how long. */
export function NoTimeYet() {
  return (
    <div className="px-4 py-20 sm:px-6">
      <Maintenance
        title="The map is down, and we do not know yet for how long"
        contact="We write here every half hour. Last word at 14:30: we have found the broken disk."
      >
        <p>Your saved routes are safe. They are kept in another place.</p>
      </Maintenance>
    </div>
  )
}
