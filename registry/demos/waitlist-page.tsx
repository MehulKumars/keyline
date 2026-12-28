import { WaitlistPage } from '@/components/pages/waitlist-page'

/** Join, and the empty place on the kiln shelf is taken. */
export function KilnQueue() {
  return <WaitlistPage onJoin={() => new Promise((done) => setTimeout(done, 700))} />
}
