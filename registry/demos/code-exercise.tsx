import { CodeExercise } from '@/components/blocks/code-exercise'
import { Button } from '@/components/ui/button'
import { runCode } from '@/lib/run-code'

/** The code really runs. Press Run: it is nearly right, and says where it is not. */
export function BasketTotal() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <CodeExercise
        title="What does the basket cost?"
        task={
          <p>
            Each entry has a <code>price</code> and an <code>amount</code>. Give back the total for the whole
            basket. Two apples at 3 should come to 6.
          </p>
        }
        filename="basket.js"
        starter={`function total(basket) {
  let sum = 0
  for (const entry of basket) {
    sum += entry.price
  }
  return sum
}`}
        run={(code) =>
          runCode(code, {
            name: 'total',
            cases: [
              { say: 'Two apples at 3 cost 6.', args: [[{ price: 3, amount: 2 }]], want: 6 },
              {
                say: 'Two apples at 3 and one melon at 5 cost 11.',
                args: [
                  [
                    { price: 3, amount: 2 },
                    { price: 5, amount: 1 },
                  ],
                ],
                want: 11,
              },
              { say: 'An empty basket costs 0.', args: [[]], want: 0 },
            ],
          })
        }
        hints={[
          'If someone takes two apples, how often is the price of an apple added right now?',
          'You need both numbers of an entry in the line that adds.',
          'Two apples at 3 are 2 times 3. In code, times is written with a star.',
        ]}
        solution={`function total(basket) {
  let sum = 0
  for (const entry of basket) {
    sum += entry.price * entry.amount
  }
  return sum
}`}
        explanation="The star is worked out before the plus, so each entry becomes one number first and is then added. An empty basket never enters the loop and stays at 0."
        after={<Button>Next: Leave out what is sold out</Button>}
      />
    </div>
  )
}

/** Another language with its own runner. The code stops, and the message says on which line. */
export function StoppedOnALine() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <CodeExercise
        title="Say hello to everyone"
        task="Print one greeting for each name in the list."
        filename="hello.py"
        indent="    "
        starter={`names = ["Ines", "Tomek", "Yara"]

for name in names:
    print("Hello " + nane)`}
        run={(code) =>
          code.includes('nane')
            ? {
                checks: [],
                error: { line: 4, say: 'Python does not know the name nane. Did you mean name?' },
              }
            : { checks: [{ say: 'Three greetings, one for each name.', pass: code.includes('print') }] }
        }
        hints={['Read the word in the message letter by letter.']}
      />
    </div>
  )
}
