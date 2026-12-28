'use client'

import { useState } from 'react'
import { CourseMap, type CourseTopic } from '@/components/blocks/course-map'
import { Exercise } from '@/components/blocks/exercise'
import { StepThrough } from '@/components/blocks/step-through'
import { Button } from '@/components/ui/button'
import { Prose } from '@/components/ui/prose'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

/** Lines as a bank writes them. The course ends with a program that reads these. */
const bank = {
  October: [
    ['02', 'Harbour Market', 'Food', 41],
    ['05', 'City Trams', 'Travel', 32],
    ['11', 'Harbour Market', 'Food', 38],
    ['19', 'Orchard Cinema', 'Going out', 24],
    ['27', 'Corner Bakery', 'Food', 9],
  ],
  November: [
    ['03', 'Harbour Market', 'Food', 52],
    ['05', 'City Trams', 'Travel', 32],
    ['14', 'Night train', 'Travel', 68],
    ['15', 'Noodle House', 'Going out', 19],
    ['28', 'Harbour Market', 'Food', 44],
  ],
} as const

type Month = keyof typeof bank

const topics: CourseTopic[] = [
  { id: 'values', title: 'Values and names', href: '#first', state: 'current', length: '5 lessons' },
  {
    id: 'if',
    title: 'Yes or no questions',
    href: '#if',
    state: 'locked',
    length: '4 lessons',
    needs: ['values'],
  },
  { id: 'lists', title: 'Lists', href: '#lists', state: 'locked', length: '6 lessons', needs: ['values'] },
  {
    id: 'loops',
    title: 'Doing it again',
    href: '#loops',
    state: 'locked',
    length: '7 lessons',
    needs: ['if', 'lists'],
  },
  {
    id: 'dicts',
    title: 'Looking things up',
    href: '#dicts',
    state: 'locked',
    length: '5 lessons',
    needs: ['lists'],
  },
  {
    id: 'files',
    title: 'Reading files',
    href: '#files',
    state: 'locked',
    length: '4 lessons',
    needs: ['loops', 'dicts'],
  },
  {
    id: 'project',
    title: 'Your budget program',
    href: '#project',
    state: 'locked',
    length: 'About 6 hours',
    needs: ['files'],
  },
]

function Finished() {
  const [month, setMonth] = useState<Month>('November')
  const lines = bank[month]
  const sums = new Map<string, number>()
  for (const [, , kind, amount] of lines) sums.set(kind, (sums.get(kind) ?? 0) + amount)
  const ranked = [...sums].sort((a, b) => b[1] - a[1])
  const most = ranked[0]?.[1] ?? 1
  return (
    <div className="panel overflow-hidden rounded-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
        <p className="font-semibold text-sm">What the finished program does</p>
        <ToggleGroup aria-label="Month" value={[month]} onValueChange={([m]) => m && setMonth(m as Month)}>
          <ToggleGroupItem value="October">October</ToggleGroupItem>
          <ToggleGroupItem value="November">November</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="grid md:grid-cols-2">
        <div className="min-w-0 bg-sunken p-5 max-md:border-b md:border-r">
          <p className="text-muted-foreground text-sm">It reads the file from the bank</p>
          <pre className="mt-3 overflow-x-auto font-mono text-sm">
            {lines
              .map(([day, place, , amount]) => `${day}  ${place.padEnd(15)} ${String(amount).padStart(3)}`)
              .join('\n')}
          </pre>
        </div>
        <div className="p-5">
          <p className="text-muted-foreground text-sm">and says where the money went</p>
          <dl className="mt-3 grid gap-3" aria-live="polite">
            {ranked.map(([kind, sum]) => (
              <div key={kind}>
                <div className="flex justify-between gap-4 text-sm">
                  <dt>{kind}</dt>
                  <dd className="font-medium tabular-nums">{sum}</dd>
                </div>
                <div aria-hidden className="mt-1.5 h-2 rounded-full bg-muted">
                  <div
                    className="h-full origin-left rounded-full bg-chart-1"
                    style={{ width: `${(sum / most) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
}

/** One course: what you will build, the first lesson to try right here, and the way through. */
export function CoursePage({ className }: { className?: string }) {
  return (
    <main data-slot="course-page" className={cn('min-h-dvh bg-background', className)}>
      <div className="mx-auto grid max-w-5xl gap-20 px-4 py-14 sm:px-8 sm:py-20 lg:gap-28">
        <header>
          <h1 className="type-display max-w-[18ch] text-balance text-5xl sm:text-6xl">
            Write a program that knows where your money went
          </h1>
          <p className="mt-5 max-w-[56ch] text-lg text-muted-foreground">
            Python from zero, for people who have never written a line of code. After 31 short lessons and
            about six hours on your own, you will have built this and can explain every line of it.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button size="lg" nativeButton={false} render={<a href="#first" />}>
              Try the first lesson
            </Button>
            <p className="text-muted-foreground text-sm">No account needed. It takes about 5 minutes.</p>
          </div>
          <div className="mt-12">
            <Finished />
          </div>
        </header>

        <section id="first" aria-labelledby="first-title" className="scroll-mt-8">
          <div className="max-w-[42rem]">
            <h2 id="first-title" className="type-display text-4xl">
              Lesson 1: Giving a value a name
            </h2>
            <Prose className="mt-5">
              <p>
                A program works with values: a price, a word, a date. To use a value again later, you give it
                a name. In Python, a single equals sign does that. Read <code>price = 3</code> as: from now
                on, price stands for 3.
              </p>
              <p>Go through these four lines one step at a time, with the buttons or the arrow keys.</p>
            </Prose>
          </div>
          <StepThrough
            className="mt-8"
            title="Two teas, please"
            code={`price = 3
cups = 2
price = price + 1
print(price * cups)`}
            steps={[
              { line: 1, say: 'The value 3 now has a name: price.', values: { price: '3' }, output: '' },
              {
                line: 2,
                say: 'A second value, 2, is called cups. The first one is still there.',
                values: { price: '3', cups: '2' },
                output: '',
              },
              {
                line: 3,
                say: 'The right side is worked out first: 3 + 1 is 4. Then the name price moves over to the 4.',
                values: { price: '4', cups: '2' },
                output: '',
              },
              {
                line: 4,
                say: 'The star means times. 4 times 2 is 8, and print shows it on the screen.',
                values: { price: '4', cups: '2' },
                output: '8',
              },
            ]}
          />
          <Exercise
            className="mt-12 max-w-[42rem]"
            question={{
              id: 'names',
              kind: 'choice',
              question: 'Line 3 says price = price + 1. What would happen if it stood after the print?',
              options: [
                {
                  id: 'same',
                  label: 'Still 8 on the screen',
                  why: 'Follow the lines from the top. How much is price when print has its turn?',
                },
                { id: 'six', label: '6 on the screen' },
                {
                  id: 'stop',
                  label: 'The program would stop with an error',
                  why: 'Every name exists before it is used, so nothing goes wrong. Only the number changes.',
                },
              ],
              answer: 'six',
              hint: 'Python reads from top to bottom and never looks ahead.',
              explanation:
                'print runs while price is still 3, and 3 times 2 is 6. The price goes up afterwards, when nobody looks any more.',
            }}
            after={<Button>Go on to lesson 2: Words are values too</Button>}
          />
        </section>

        <section aria-labelledby="way-title">
          <h2 id="way-title" className="type-display text-4xl">
            31 lessons, then your own program
          </h2>
          <p className="mt-3 max-w-[56ch] text-muted-foreground">
            A lesson takes 5 to 12 minutes and ends with something to try. Some topics open only after two
            others, because they use both.
          </p>
          <CourseMap className="mt-10 max-w-3xl" topics={topics} label="Topics of the course" />
        </section>

        <section aria-labelledby="need-title" className="grid gap-x-16 gap-y-8 border-t pt-10 md:grid-cols-2">
          <h2 id="need-title" className="type-display max-w-[16ch] text-3xl">
            What you need before you begin
          </h2>
          <dl className="grid gap-5">
            <div>
              <dt className="font-medium">Knowledge</dt>
              <dd className="text-muted-foreground">
                None. Adding and multiplying is all the maths there is.
              </dd>
            </div>
            <div>
              <dt className="font-medium">A device</dt>
              <dd className="text-muted-foreground">
                Any computer with a browser. A phone is fine for reading, but not for the project.
              </dd>
            </div>
            <div>
              <dt className="font-medium">A bank file</dt>
              <dd className="text-muted-foreground">
                Only for the last part. There is one to practise with if you would rather not use your own.
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </main>
  )
}
