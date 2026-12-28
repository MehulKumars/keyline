import { type CodeStep, StepThrough } from '@/components/blocks/step-through'
import { cn } from '@/lib/cn'

const code = `prices = [4, 0, 7]
total = 0

for price in prices:
    if price == 0:
        continue
    total = total + price

print(total)`

const list = '[4, 0, 7]'
const steps: CodeStep[] = [
  {
    line: 1,
    say: 'Python makes a list with three prices and calls it prices.',
    values: { prices: list },
    output: '',
  },
  {
    line: 2,
    say: 'total starts at 0, because nothing has been added yet.',
    values: { prices: list, total: '0' },
    output: '',
  },
  {
    line: 4,
    say: 'The loop takes the first price out of the list. It is 4.',
    values: { prices: list, total: '0', price: '4' },
    output: '',
  },
  {
    line: 5,
    say: 'Is 4 equal to 0? No, so the line below is skipped.',
    values: { prices: list, total: '0', price: '4' },
    output: '',
  },
  {
    line: 7,
    say: '0 + 4 is worked out first. The answer, 4, then becomes the new total.',
    values: { prices: list, total: '4', price: '4' },
    output: '',
  },
  {
    line: 4,
    say: 'Back to the top of the loop for the second price. It is 0.',
    values: { prices: list, total: '4', price: '0' },
    output: '',
  },
  {
    line: 5,
    say: 'Is 0 equal to 0? Yes, so Python goes into the line below.',
    values: { prices: list, total: '4', price: '0' },
    output: '',
  },
  {
    line: 6,
    say: 'continue means: leave this round here and go on with the next price.',
    values: { prices: list, total: '4', price: '0' },
    output: '',
  },
  {
    line: 4,
    say: 'The third price is 7. It is also the last one.',
    values: { prices: list, total: '4', price: '7' },
    output: '',
  },
  {
    line: 5,
    say: '7 is not 0, so it is not skipped.',
    values: { prices: list, total: '4', price: '7' },
    output: '',
  },
  {
    line: 7,
    say: '4 + 7 is 11, and that is the new total.',
    values: { prices: list, total: '11', price: '7' },
    output: '',
  },
  {
    line: 9,
    say: 'The list is used up, so the loop is over. print puts the total on the screen.',
    values: { prices: list, total: '11', price: '7' },
    output: '11',
  },
]
/** Which price the loop holds in each step. */
const holding = [-1, -1, 0, 0, 0, 1, 1, 1, 2, 2, 2, -1]

/** A loop that adds up prices, with the list drawn beside it. */
export function AddingPrices() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <StepThrough
        title="Adding up a basket"
        code={code}
        steps={steps}
        start={4}
        draw={(_, i) => (
          <div aria-hidden className="flex gap-1.5">
            {[4, 0, 7].map((price, k) => (
              <span
                key={price}
                className={cn(
                  'grid size-11 place-items-center rounded-md border text-lg tabular-nums transition-colors duration-base',
                  holding[i] === k && 'border-brand bg-brand-soft font-semibold text-brand-text',
                  (i === 11 || (holding[i] ?? 0) > k) && 'text-muted-foreground',
                )}
              >
                {price}
              </span>
            ))}
          </div>
        )}
      />
    </div>
  )
}

/** Only code and values: how two variables trade places. */
export function TradingPlaces() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <StepThrough
        title="Why a swap needs a third name"
        code={`let left = 'tea'
let right = 'milk'

const kept = left
left = right
right = kept`}
        steps={[
          { line: 1, say: 'left now holds tea.', values: { left: "'tea'" } },
          { line: 2, say: 'right now holds milk.', values: { left: "'tea'", right: "'milk'" } },
          {
            line: 4,
            say: 'We keep a copy of tea, because the next line will write over it.',
            values: { left: "'tea'", right: "'milk'", kept: "'tea'" },
          },
          {
            line: 5,
            say: 'left becomes milk. Without kept, the word tea would be gone now.',
            values: { left: "'milk'", right: "'milk'", kept: "'tea'" },
          },
          {
            line: 6,
            say: 'right gets the tea we kept. The two have traded places.',
            values: { left: "'milk'", right: "'tea'", kept: "'tea'" },
          },
        ]}
      />
    </div>
  )
}
