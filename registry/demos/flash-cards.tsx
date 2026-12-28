import { type FlashCard, FlashCards, type Recall } from '@/components/blocks/flash-cards'
import { Button } from '@/components/ui/button'

const again: Record<Recall, string> = { forgot: 'tomorrow', slow: 'in 3 days', knew: 'in 9 days' }

const python: FlashCard[] = [
  {
    id: 'index',
    front: 'Which place does the first thing in a list have?',
    back: 'Place 0. The last one has the length minus 1.',
    source: { title: 'Lists count from zero', href: '#lists' },
  },
  {
    id: 'equals',
    front: 'What is the difference between = and == ?',
    back: 'One gives a value a name. Two ask whether both sides are the same.',
    source: { title: 'Yes or no questions', href: '#if' },
  },
  {
    id: 'range',
    front: 'Which numbers does range(3) give?',
    back: '0, 1 and 2. The end is never part of it.',
    source: { title: 'Doing it again', href: '#loops' },
  },
]

/** Three cards from a Python course. Space shows the answer, 1 to 3 grade it. */
export function MorningReview() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <FlashCards
        title="Morning review"
        cards={python}
        comesBack={(_, recall) => again[recall]}
        after={<Button>Go on with Doing it again</Button>}
      />
    </div>
  )
}

/** Nothing to review. */
export function NothingDue() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <FlashCards
        title="Birds of the coast"
        cards={[]}
        comesBack={() => 'tomorrow'}
        after={<Button variant="secondary">Learn five new birds</Button>}
      />
    </div>
  )
}
