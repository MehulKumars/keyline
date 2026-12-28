import { StackCards } from '@/components/motion/stack-cards'

const questions = [
  {
    ask: 'Turn on the shower and the kitchen tap together',
    why: 'If one of them drops to a trickle, the pipes are narrow or furred up. That costs more than a new boiler.',
  },
  {
    ask: 'Ask to see the last service charge statement',
    why: 'Look for a line called reserve or sinking fund. If it is empty and the roof is thirty years old, you will be paying for the roof.',
  },
  {
    ask: 'Open every window once',
    why: 'Painted shut is a small job. Swollen frames mean water has been getting in.',
  },
  {
    ask: 'Look behind the wardrobe on the outside wall',
    why: 'Fresh paint in one corner only is worth a question.',
  },
  {
    ask: 'Stand still for a minute with the windows closed',
    why: 'You will hear the lift, the road or the neighbour above, whichever one you would live with.',
  },
]

/** Held in one hand while walking through a flat: one thing to do at a time, nothing to scroll. */
export function FlatViewing() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <h3 className="font-semibold text-lg">Before you leave the flat</h3>
      <StackCards label="Checks for a flat viewing">
        {questions.map((q) => (
          <div key={q.ask} className="grid min-h-60 content-between gap-6 p-6">
            <p className="type-display text-2xl">{q.ask}</p>
            <p className="text-muted-foreground text-sm">{q.why}</p>
          </div>
        ))}
      </StackCards>
    </div>
  )
}
