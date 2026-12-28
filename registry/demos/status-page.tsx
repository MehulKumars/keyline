import { StatusPage } from '@/components/pages/status-page'

/** A quiet day. */
export function AllWell() {
  return <StatusPage />
}

/** One service is slow. The sentence at the top is worked out from the list. */
export function AlertsAreSlow() {
  return (
    <StatusPage
      checked="1 minute ago"
      services={[
        {
          name: 'Kiln alerts',
          does: 'Messages when a kiln stops climbing or is done',
          state: 'slow',
          now: 'Messages arrive about 15 minutes late. Please look at the kiln itself tonight. Next news here at 21:30.',
        },
        { name: 'Booking', does: 'Taking a shelf and seeing the calendar', state: 'working' },
        { name: 'Billing', does: 'Bills to members and their payments', state: 'working' },
        { name: 'Exports', does: 'Firing logs as a spreadsheet', state: 'working' },
      ]}
    />
  )
}
