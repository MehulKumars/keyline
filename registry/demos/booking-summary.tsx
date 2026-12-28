import { BookingSummary } from '@/components/blocks/booking-summary'
import { DarkroomBench } from '@/components/pages/booking-pictures'
import { Button } from '@/components/ui/button'

export function DarkroomEvening() {
  return (
    <BookingSummary
      what="One enlarger, with chemistry"
      start="2027-01-07T18:00:00+05:30"
      minutes={180}
      timeZone="Asia/Kolkata"
      media={<DarkroomBench />}
      where="Yard behind the station, second door. The code for the lock comes by text message."
      prices={[
        { label: '3 hours at ₹350', amount: 1050 },
        { label: 'Chemistry', amount: 150 },
      ]}
      change="Move or cancel it for free until Wednesday evening."
      action={<Button size="lg">Book this time</Button>}
    />
  )
}

/** Before a time is chosen. */
export function NoTimeYet() {
  return (
    <BookingSummary
      what="Tennis court 2, clay"
      minutes={60}
      timeZone="Asia/Kolkata"
      where="Riverside courts, gate on the south side"
      prices={[{ label: '1 hour', amount: 400 }]}
      change="Free to cancel until two hours before. When it rains, you pay nothing."
      action={
        <Button size="lg" disabled>
          Book this time
        </Button>
      }
    />
  )
}
