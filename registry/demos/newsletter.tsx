import { Newsletter } from '@/components/blocks/newsletter'
import { Link } from '@/components/ui/link'

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

export function BirdLetter() {
  return (
    <Newsletter
      title="What is flying over this month"
      submit="Send it to me"
      promise="Unsubscribe with one click. The address is used for nothing else."
      onSubscribe={() => wait(900)}
    >
      <p>
        One letter on the first Sunday of the month: ten birds to listen for, with their songs. Read{' '}
        <Link href="#december">December’s letter</Link> first.
      </p>
    </Newsletter>
  )
}

/** Send any address to see what a refusal looks like. */
export function Refused() {
  return (
    <Newsletter
      title="Get a note when the next version is out"
      onSubscribe={async () => {
        await wait(600)
        throw new Error('This address is already on the list.')
      }}
    >
      <p>Three or four times a year. What changed, and what to do before you update.</p>
    </Newsletter>
  )
}
