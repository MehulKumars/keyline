'use client'

import { ArrowLeftIcon, CheckIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type AlgorithmStep, AlgorithmView } from '@/components/blocks/algorithm-view'
import { CodeExercise } from '@/components/blocks/code-exercise'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'
import { type CodeCase, runCode } from '@/lib/run-code'

interface Problem {
  id: string
  title: string
  /** What it trains. */
  topic: 'Loops' | 'Text' | 'Looking things up' | 'Two pointers'
  level: 'Warm-up' | 'Steady' | 'Tough'
  task: string
  name: string
  starter: string
  cases: CodeCase[]
  hints: string[]
  solution: string
  explanation: string
  /** The idea as a picture, for people who are stuck on how, not on what. */
  idea?: { title: string; steps: AlgorithmStep[] }
}

const letters = 'level'.split('').map((value, i) => ({ id: `${value}${i}`, value }))

/** Replace with your own problems. Every case is a sentence and really runs. */
const problems: Problem[] = [
  {
    id: 'rain',
    title: 'Count the rainy days',
    topic: 'Loops',
    level: 'Warm-up',
    task: 'You get a list with the millimetres of rain for each day. Give back how many days had any rain at all.',
    name: 'rainyDays',
    starter: 'function rainyDays(rain) {\n  \n}',
    cases: [
      { say: 'In a week with rain on two days, the answer is 2.', args: [[0, 4, 0, 0, 1, 0, 0]], want: 2 },
      { say: 'A dry week gives 0.', args: [[0, 0, 0]], want: 0 },
      { say: 'Half a millimetre counts as rain.', args: [[0.5]], want: 1 },
    ],
    hints: [
      'What do you have to remember while you go through the days?',
      'Start a count at 0 and add 1 whenever a day has more than 0.',
    ],
    solution:
      'function rainyDays(rain) {\n  let count = 0\n  for (const day of rain) {\n    if (day > 0) count += 1\n  }\n  return count\n}',
    explanation:
      'One number to remember, one look at each day. Most loops you will ever write look like this.',
  },
  {
    id: 'mirror',
    title: 'Same word backwards',
    topic: 'Two pointers',
    level: 'Steady',
    task: 'Some words read the same from both ends, like level. Give back true for those and false for all others.',
    name: 'isMirror',
    starter: 'function isMirror(word) {\n  let left = 0\n  let right = word.length - 1\n\n  return true\n}',
    cases: [
      { say: 'level reads the same from both ends.', args: ['level'], want: true },
      { say: 'river does not.', args: ['river'], want: false },
      { say: 'noon has no middle letter, and still counts.', args: ['noon'], want: true },
      { say: 'A single letter counts too.', args: ['a'], want: true },
    ],
    hints: [
      'Which two letters could already prove that a word is not the same backwards?',
      'Compare the letters at left and right. If they differ, you are done.',
      'If they are equal, move both one step towards the middle, and stop when they meet.',
    ],
    solution:
      'function isMirror(word) {\n  let left = 0\n  let right = word.length - 1\n  while (left < right) {\n    if (word[left] !== word[right]) return false\n    left += 1\n    right -= 1\n  }\n  return true\n}',
    explanation:
      'The first pair that differs settles it, so most words are done after one look. The middle letter never needs one.',
    idea: {
      title: 'Two fingers, moving inwards',
      steps: [
        {
          items: letters,
          pointers: { left: 0, right: 4 },
          look: [0, 4],
          say: 'One finger on each end. l and l are the same.',
        },
        {
          items: letters,
          pointers: { left: 1, right: 3 },
          look: [1, 3],
          settled: [0, 4],
          say: 'Both move in by one. e and e are the same.',
        },
        {
          items: letters,
          pointers: { left: 2, right: 2 },
          settled: [0, 1, 2, 3, 4],
          say: 'They meet in the middle. Nothing differed, so the word is a mirror.',
        },
      ],
    },
  },
  {
    id: 'pair',
    title: 'Two gifts for the voucher',
    topic: 'Looking things up',
    level: 'Tough',
    task: 'You get a list of prices and the value of a voucher. Give back the places of the two different gifts that use it up exactly, the smaller place first. If there are none, give back an empty list.',
    name: 'twoGifts',
    starter: 'function twoGifts(prices, voucher) {\n  \n}',
    cases: [
      { say: '15 is the 4 at place 0 and the 11 at place 2.', args: [[4, 7, 11, 20], 15], want: [0, 2] },
      { say: 'The same gift cannot be taken twice.', args: [[5, 8, 3], 10], want: [] },
      { say: 'Two gifts may cost the same.', args: [[3, 6, 3], 6], want: [0, 2] },
    ],
    hints: [
      'You hold a gift for 4 and the voucher is worth 15. What exactly are you looking for?',
      'Going through all others for every gift works. Can you remember what you have already seen instead?',
      'Keep a Map from price to place. For each gift, ask it for voucher minus price first, then add the gift.',
    ],
    solution:
      'function twoGifts(prices, voucher) {\n  const seen = new Map()\n  for (let i = 0; i < prices.length; i++) {\n    const missing = voucher - prices[i]\n    if (seen.has(missing)) return [seen.get(missing), i]\n    seen.set(prices[i], i)\n  }\n  return []\n}',
    explanation:
      'Asking before adding is what stops a gift from finding itself. With a thousand gifts this looks a thousand times, not half a million.',
  },
  {
    id: 'initials',
    title: 'Initials from a name',
    topic: 'Text',
    level: 'Warm-up',
    task: 'Give back the first letter of each word in a name, in capitals. Ada Lovelace becomes AL.',
    name: 'initials',
    starter: "function initials(name) {\n  const words = name.split(' ')\n  \n}",
    cases: [
      { say: 'Ada Lovelace becomes AL.', args: ['Ada Lovelace'], want: 'AL' },
      { say: 'Three names give three letters.', args: ['Juana Inés Cruz'], want: 'JIC' },
      { say: 'Small letters become capitals.', args: ['bell hooks'], want: 'BH' },
    ],
    hints: [
      'words is a list now. How do you get to the first letter of one word?',
      'word[0] is the first letter.',
    ],
    solution:
      "function initials(name) {\n  const words = name.split(' ')\n  return words.map((word) => word[0].toUpperCase()).join('')\n}",
    explanation:
      'Take apart, change each part, put together again. Many tasks with text have these three steps.',
  },
  {
    id: 'letters',
    title: 'The most used letter',
    topic: 'Looking things up',
    level: 'Steady',
    task: 'Give back the letter that comes up most often in a word. If two come up equally often, the one that appears first wins.',
    name: 'mostUsed',
    starter: 'function mostUsed(word) {\n  const counts = {}\n  \n}',
    cases: [
      { say: 'In banana it is a.', args: ['banana'], want: 'a' },
      { say: 'In otter it is t.', args: ['otter'], want: 't' },
      { say: 'In sun all come up once, so it is s.', args: ['sun'], want: 's' },
    ],
    hints: [
      'First count, then compare. Do the two jobs one after the other.',
      'Go through the word a second time, and keep the letter with the highest count so far.',
    ],
    solution:
      'function mostUsed(word) {\n  const counts = {}\n  for (const letter of word) {\n    counts[letter] = (counts[letter] ?? 0) + 1\n  }\n  let best = word[0]\n  for (const letter of word) {\n    if (counts[letter] > counts[best]) best = letter\n  }\n  return best\n}',
    explanation: 'Greater than, not greater or equal, is what lets the first letter win a tie.',
  },
  {
    id: 'climb',
    title: 'The longest climb',
    topic: 'Loops',
    level: 'Steady',
    task: 'You get the heights along a path. Give back how many steps in a row go up, at most.',
    name: 'longestClimb',
    starter: 'function longestClimb(heights) {\n  \n}',
    cases: [
      { say: '1, 3, 5, 4, 6 goes up twice in a row.', args: [[1, 3, 5, 4, 6]], want: 2 },
      { say: 'A path that only goes down gives 0.', args: [[9, 7, 2]], want: 0 },
      { say: 'Level ground is not a climb.', args: [[4, 4, 5]], want: 1 },
      { say: 'The longest climb can be at the very end.', args: [[5, 1, 2, 3, 4]], want: 3 },
    ],
    hints: [
      'Two things to remember: how long the climb is right now, and the longest so far.',
      'When it does not go up, the climb of right now starts again at 0.',
    ],
    solution:
      'function longestClimb(heights) {\n  let now = 0\n  let longest = 0\n  for (let i = 1; i < heights.length; i++) {\n    now = heights[i] > heights[i - 1] ? now + 1 : 0\n    longest = Math.max(longest, now)\n  }\n  return longest\n}',
    explanation: 'Writing down the longest after every step means a climb at the very end is not forgotten.',
  },
]

const TOPICS = ['All topics', 'Loops', 'Text', 'Looking things up', 'Two pointers']

/** Problems on the left, the open one on the right. On a phone one after the other. */
export function PracticePage({ className }: { className?: string }) {
  const [picked, setPicked] = useState<string | null>(null)
  const [solved, setSolved] = useState<string[]>(['rain'])
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [words, setWords] = useState('')
  const [topic, setTopic] = useState('All topics')
  const [state, setState] = useState('all')
  const [idea, setIdea] = useState(false)

  const list = problems.filter(
    (p) =>
      (topic === 'All topics' || p.topic === topic) &&
      (state === 'all' || solved.includes(p.id) === (state === 'solved')) &&
      `${p.title} ${p.topic}`.toLowerCase().includes(words.trim().toLowerCase()),
  )
  const open =
    problems.find((p) => p.id === picked) ?? problems.find((p) => !solved.includes(p.id)) ?? problems[0]
  const following = problems.find((p) => p.id !== open?.id && !solved.includes(p.id))
  const pick = (id: string) => {
    setPicked(id)
    setIdea(false)
    window.scrollTo({ top: 0 })
  }
  const clear = () => {
    setWords('')
    setTopic('All topics')
    setState('all')
  }
  if (!open) return null

  return (
    <div data-slot="practice-page" className={cn('min-h-dvh bg-background', className)}>
      <header className="border-b">
        <div className="flex h-14 items-center justify-between gap-4 px-4 lg:px-6">
          <h1 className="font-semibold">Practice</h1>
          <p className="text-muted-foreground text-sm tabular-nums">
            {solved.length} of {problems.length} solved
          </p>
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[22rem_minmax(0,1fr)]">
        <section
          aria-label="Problems"
          className={cn(
            'lg:sticky lg:top-0 lg:h-dvh lg:self-start lg:overflow-y-auto lg:border-r',
            picked && 'max-lg:hidden',
          )}
        >
          <div className="grid gap-2.5 border-b p-4">
            <InputGroup>
              <InputGroupAddon>
                <MagnifyingGlassIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label="Search problems"
                placeholder="Search problems"
                value={words}
                onChange={(e) => setWords(e.target.value)}
              />
            </InputGroup>
            <div className="flex gap-2">
              <Select
                items={TOPICS.map((t) => ({ value: t, label: t }))}
                value={topic}
                onValueChange={(t) => setTopic(t as string)}
              >
                <SelectTrigger aria-label="Topic" className="flex-1" />
                <SelectContent>
                  {TOPICS.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <ToggleGroup aria-label="Show" value={[state]} onValueChange={([s]) => setState(s ?? 'all')}>
                <ToggleGroupItem value="all">All</ToggleGroupItem>
                <ToggleGroupItem value="open">To do</ToggleGroupItem>
                <ToggleGroupItem value="solved">Solved</ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>

          {list.length === 0 ? (
            <div className="px-4 py-10 text-sm">
              <p className="font-medium">No problem fits all of that.</p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={clear}>
                Clear the filters
              </Button>
            </div>
          ) : (
            <ul className="p-2">
              {list.map((p) => {
                const done = solved.includes(p.id)
                return (
                  <li key={p.id}>
                    <Button
                      variant="ghost"
                      onClick={() => pick(p.id)}
                      aria-current={p.id === open.id ? 'true' : undefined}
                      className="h-auto w-full items-start justify-start gap-3 whitespace-normal px-2.5 py-2.5 text-left font-normal lg:aria-[current=true]:bg-accent [&_svg]:size-2.5"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          'mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-full border-2',
                          done ? 'border-active bg-active text-active-foreground' : 'border-border-strong',
                        )}
                      >
                        {done && <CheckIcon weight="bold" className="size-2.5" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-sm">
                          {done && <span className="sr-only">Solved: </span>}
                          {p.title}
                        </span>
                        <span className="flex justify-between gap-4 text-muted-foreground text-sm">
                          <span>{p.topic}</span>
                          <span>{p.level}</span>
                        </span>
                      </span>
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <main className={cn('min-w-0 px-4 py-8 sm:px-8 lg:py-12', !picked && 'max-lg:hidden')}>
          <div className="mx-auto max-w-2xl">
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2 mb-4 lg:hidden"
              onClick={() => setPicked(null)}
            >
              <ArrowLeftIcon />
              All problems
            </Button>
            <CodeExercise
              key={open.id}
              title={open.title}
              task={open.task}
              filename={`${open.id}.js`}
              starter={open.starter}
              defaultCode={drafts[open.id]}
              onCodeChange={(code) => setDrafts((all) => ({ ...all, [open.id]: code }))}
              run={(code) => runCode(code, { name: open.name, cases: open.cases })}
              hints={open.hints}
              solution={open.solution}
              explanation={open.explanation}
              onSolved={() => setSolved((all) => (all.includes(open.id) ? all : [...all, open.id]))}
              after={following && <Button onClick={() => pick(following.id)}>Next: {following.title}</Button>}
            />
            {open.idea && (
              <div className="mt-8 border-t pt-6">
                {idea ? (
                  <AlgorithmView title={open.idea.title} steps={open.idea.steps} />
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                    <p className="text-muted-foreground text-sm">Not sure how to begin?</p>
                    <Button variant="secondary" onClick={() => setIdea(true)}>
                      Watch the idea
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
