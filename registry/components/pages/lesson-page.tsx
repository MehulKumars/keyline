'use client'

import { type ReactNode, useState } from 'react'
import { type ExerciseQuestion, Quiz } from '@/components/blocks/exercise'
import { type Lesson, LessonLayout } from '@/components/blocks/lesson-layout'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Prose } from '@/components/ui/prose'
import { cn } from '@/lib/cn'

const lesson = (title: string, length: string, state: Lesson['state']): Lesson => ({
  title,
  length,
  state,
  href: `#${title.toLowerCase().replace(/\W+/g, '-')}`,
})

/** Replace with your own course. The text of the lesson is in Body. */
const content = {
  course: { title: 'How programs find things', href: '#course' },
  outline: [
    {
      title: 'Looking one by one',
      lessons: [
        lesson('A list is a queue', '5 min', 'done'),
        lesson('Halving a sorted list', '9 min', 'done'),
      ],
    },
    {
      title: 'Knowing where to look',
      lessons: [
        lesson('Turning a word into a number', '7 min', 'done'),
        lesson('Two words, one shelf', '8 min', 'current'),
        lesson('When to buy more shelves', '6 min', 'open'),
        lesson('Taking a word out again', '7 min', 'open'),
      ],
    },
    {
      title: 'Build your own',
      lessons: [lesson('A dictionary in 40 lines', '25 min', 'locked')],
    },
  ],
  title: 'Two words, one shelf',
  goal: 'You can say what happens when two keys land in the same place, and why it is still fast.',
  previous: { title: 'Turning a word into a number', href: '#turning-a-word-into-a-number' },
  next: { title: 'When to buy more shelves', href: '#when-to-buy-more-shelves' },
}

const questions: ExerciseQuestion[] = [
  {
    id: 'same',
    kind: 'choice',
    question: '“plum” and “fig” both land on shelf 6. You ask for “fig”. What happens?',
    options: [
      {
        id: 'lost',
        label: 'You get plum, because it was there first',
        why: 'The shelf keeps the whole word next to its value, so it can tell them apart.',
      },
      { id: 'walk', label: 'It goes to shelf 6 and compares the words there' },
      {
        id: 'all',
        label: 'It looks through all eight shelves',
        why: 'The number already says which shelf. The other seven are never touched.',
      },
    ],
    answer: 'walk',
    hint: 'What is stored on a shelf: only the value, or the word as well?',
    explanation:
      'The number brings you to the shelf. There the words themselves are compared, one by one, and there are only two.',
  },
  {
    id: 'worst',
    kind: 'choice',
    question: 'A thousand words, and by bad luck all on one shelf. How fast is it now?',
    options: [
      {
        id: 'fast',
        label: 'As fast as before, the shelf is known',
        why: 'Finding the shelf is quick, but then you still have to find the word on it.',
      },
      { id: 'list', label: 'As slow as a plain list' },
      {
        id: 'never',
        label: 'It cannot find anything any more',
        why: 'Everything is still there. It just takes longer.',
      },
    ],
    answer: 'list',
    hint: 'Think of the first lesson.',
    explanation:
      'One long shelf is a list. That is why the number should spread words out as evenly as it can.',
  },
]

const SHELVES = 8
/** Adds up the letters. Simple on purpose, so it can be checked by hand. */
const shelfOf = (word: string) => [...word].reduce((n, c) => n + (c.codePointAt(0) ?? 0), 0) % SHELVES

/** Eight shelves that fill up. Type a word to see where it goes. */
function Shelves() {
  const [words, setWords] = useState(['pear', 'plum', 'fig', 'quince', 'melon'])
  const [word, setWord] = useState('apple')
  const clean = word.trim().toLowerCase()
  const target = clean ? shelfOf(clean) : -1
  const known = words.includes(clean)
  return (
    <figure className="panel p-5">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (clean && !known) setWords([...words, clean])
          setWord('')
        }}
      >
        <Field className="min-w-40 flex-1">
          <FieldLabel>A word to store</FieldLabel>
          <Input value={word} maxLength={14} onChange={(e) => setWord(e.target.value)} autoComplete="off" />
        </Field>
        <Button type="submit" variant="outline" disabled={!clean || known}>
          Put it on its shelf
        </Button>
      </form>
      <ol className="mt-5 divide-y border-t text-sm" start={0}>
        {Array.from({ length: SHELVES }, (_, n) => (
          <li
            key={n}
            className={cn(
              'flex min-h-9 items-center gap-3 px-3 transition-colors duration-quick',
              n === target && 'bg-brand-soft',
            )}
          >
            <span className="w-4 text-muted-foreground tabular-nums">{n}</span>
            <span className="flex flex-wrap gap-x-4">
              {words
                .filter((w) => shelfOf(w) === n)
                .map((w) => (
                  <span key={w} className={cn(w === clean && 'font-medium text-brand-text')}>
                    {w}
                  </span>
                ))}
              {n === target && !known && <span className="text-brand-text">{clean} goes here</span>}
            </span>
          </li>
        ))}
      </ol>
    </figure>
  )
}

function Body({ play }: { play: ReactNode }) {
  return (
    <Prose>
      <p>
        In the last lesson every word became a number, and the number told us which shelf to use. There are
        eight shelves and far more than eight words. Sooner or later two of them want the same one.
      </p>
      <p>That is called a collision. It sounds like an accident, but it is planned for.</p>
      <h2>See it happen</h2>
      <p>Type a word. The marked row is where it will go. Try to find one that lands beside another.</p>
      <div data-slot="play">{play}</div>
      <h2>What the shelf does</h2>
      <p>
        Each shelf holds a short list of pairs: the word and what belongs to it. When you ask for a word, two
        things happen.
      </p>
      <ol>
        <li>
          The number is worked out, which gives the shelf. This takes the same time for any amount of words.
        </li>
        <li>The words on that shelf are compared with yours, one by one.</li>
      </ol>
      <CodeBlock
        filename="find.py"
        highlight={[2]}
        code={`def find(shelves, word):
    shelf = shelves[number(word) % len(shelves)]
    for key, value in shelf:
        if key == word:
            return value
    return None`}
      />
      <p>
        Step two is a plain list again, the slow kind from the first lesson. It is fine because the list is
        short: with as many shelves as words, most shelves hold one or none.
      </p>
      <blockquote>
        <p>The trick is not to avoid collisions. It is to keep them small.</p>
      </blockquote>
    </Prose>
  )
}

/** A lesson with something to play with in the text and questions beside it. */
export function LessonPage() {
  const [complete, setComplete] = useState(false)
  return (
    <LessonLayout
      course={content.course}
      outline={content.outline}
      title={content.title}
      goal={content.goal}
      complete={complete}
      previous={content.previous}
      next={content.next}
      asideLabel="Questions"
      aside={
        <Quiz
          title="Check yourself"
          questions={questions}
          onFinish={() => setComplete(true)}
          after={
            <Button nativeButton={false} render={<a href={content.next.href} />}>
              Go to the next lesson
            </Button>
          }
        />
      }
    >
      <Body play={<Shelves />} />
    </LessonLayout>
  )
}
