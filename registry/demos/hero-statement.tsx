import { HeroStatement } from '@/components/blocks/hero-statement'
import { buttonVariants } from '@/components/ui/button'
import { Link } from '@/components/ui/link'

export function BirdingLog() {
  return (
    <HeroStatement
      statement="Write down a bird while it is still on the branch, and find it again by month, by place or by song."
      action={
        <>
          <a href="#download" className={buttonVariants({ size: 'lg' })}>
            Download Treeline
          </a>
          <a href="#sample" className={buttonVariants({ size: 'lg', variant: 'ghost' })}>
            See a list
          </a>
        </>
      }
    >
      <p>
        Treeline is a field log for Android and iPhone. It works without a signal, keeps your list on your own
        phone and exports to a plain spreadsheet.
      </p>
      <p>
        Free for one list. <Link href="#prices">Several lists cost £12 a year.</Link>
      </p>
    </HeroStatement>
  )
}

/** Only the sentence. Enough for a studio, a person or a very small tool. */
export function OnlyTheSentence() {
  return (
    <HeroStatement statement="Oak & Pim repairs wooden boats under nine metres, on the slip at Garrow, all year." />
  )
}
