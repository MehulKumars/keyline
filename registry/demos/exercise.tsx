import { Exercise, type ExerciseQuestion, Quiz } from '@/components/blocks/exercise'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'

const loop: ExerciseQuestion = {
  id: 'loop',
  kind: 'choice',
  question: 'What does this print?',
  given: (
    <CodeBlock
      code={`names = ["Ada", "Lin", "Omar"]
for i in range(1, len(names)):
    print(names[i])`}
    />
  ),
  options: [
    {
      id: 'all',
      label: 'Ada, Lin, Omar',
      why: 'The count starts at 1. Which name is number 1 when the first one is number 0?',
    },
    { id: 'last', label: 'Lin, Omar' },
    {
      id: 'first',
      label: 'Ada, Lin',
      why: 'The end of a range is left out, but here the end is 3, and there is no names[3].',
    },
  ],
  answer: 'last',
  hint: 'Write down the values of i first. There are two.',
  explanation: 'range(1, 3) gives 1 and 2. Lists count from 0, so names[1] is Lin and names[2] is Omar.',
}

const capital: ExerciseQuestion = {
  id: 'sum',
  kind: 'written',
  question: 'Write a function that adds up the prices and leaves out anything free.',
  code: true,
  starter: 'function total(prices) {\n  \n}',
  check: (text) => /reduce|for\s*\(|\.forEach|for\s+\w+/.test(text) && /return/.test(text),
  solution: 'function total(prices) {\n  return prices.reduce((sum, p) => sum + p, 0)\n}',
  hint: 'Adding zero changes nothing. Do you need to leave the free ones out at all?',
  explanation:
    'A price of 0 adds nothing, so summing everything is already right. The shortest rule is often no rule.',
}

/** Pick, check, and get a reason when it is wrong. */
export function OneQuestion() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Exercise question={loop} />
    </div>
  )
}

/** An answer typed as code. */
export function WriteCode() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Exercise question={capital} />
    </div>
  )
}

/** Several questions, with a way back to the ones that were missed. */
export function ShortQuiz() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <Quiz
        title="Before you go on"
        questions={[
          {
            id: 'tide',
            kind: 'choice',
            question: 'High water was at 06:10. When is the next low water, roughly?',
            options: [
              { id: 'a', label: '09:15', why: 'That is halfway down. The water falls for about six hours.' },
              { id: 'b', label: '12:25' },
              { id: 'c', label: '18:35', why: 'That is the next high water, one full round later.' },
            ],
            answer: 'b',
            hint: 'From high to high takes about twelve and a half hours.',
            explanation:
              'Half of twelve and a half hours is a little over six, so low water is around 12:25.',
          },
          loop,
        ]}
        after={<Button>Go to the next lesson</Button>}
      />
    </div>
  )
}
