import { BookingPage } from '@/components/pages/booking-page'

export function WholePage() {
  return <BookingPage onBook={() => new Promise((done) => setTimeout(done, 700))} />
}
