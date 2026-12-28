'use client'

import { CheckCircleIcon, LightbulbIcon, XCircleIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { RadioCard, RadioGroup } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/cn'

export interface ExerciseOption {
  id: string
  label: ReactNode
  /** Said when someone picks this and it is wrong. Point at the mistake, not at the answer. */
  why?: ReactNode
}

interface Base {
  id: string
  question: ReactNode
  /** Code, a picture or data the question is about. */
  given?: ReactNode
  hint?: ReactNode
  /** Why the answer is right. Shown once it is found or given up. */
  explanation: ReactNode
}

export type ExerciseQuestion =
  | (Base & { kind: 'choice'; options: ExerciseOption[]; answer: string })
  | (Base & {
      kind: 'written'
      check: (text: string) => boolean
      /** Shown when someone asks for the answer. */
      solution: string
      /** Text already in the box, such as the first line of a function. */
      starter?: string
      placeholder?: string
      /** Sets the box in the code face. */
      code?: boolean
    })

export type ExerciseResult = 'solved' | 'shown'

export interface ExerciseProps extends Omit<ComponentProps<'section'>, 'children' | 'onSelect'> {
  question: ExerciseQuestion
  /** Called once, when the right answer is found or the answer was shown. */
  onDone?: (result: ExerciseResult) => void
  /** What comes after the explanation, such as a button to the next lesson. */
  after?: ReactNode
}

/** One question. Wrong answers get a reason and another try; after two, the answer can be shown. */
export function Exercise({ question: q, onDone, after, className, ...props }: ExerciseProps) {
  const id = useId()
  const [value, setValue] = useState(q.kind === 'written' ? (q.starter ?? '') : '')
  const [checked, setChecked] = useState<string | null>(null)
  const [tries, setTries] = useState(0)
  const [hint, setHint] = useState(false)
  const [done, setDone] = useState<ExerciseResult | null>(null)

  const right = q.kind === 'choice' ? value === q.answer : q.check(value)
  const wrong = checked !== null && checked === value && !done
  const why = q.kind === 'choice' && wrong ? q.options.find((o) => o.id === value)?.why : undefined

  const finish = (result: ExerciseResult) => {
    setDone(result)
    onDone?.(result)
  }
  const check = () => {
    setChecked(value)
    if (right) finish('solved')
    else setTries(tries + 1)
  }
  const show = () => {
    setValue(q.kind === 'choice' ? q.answer : q.solution)
    finish('shown')
  }

  return (
    <section
      data-slot="exercise"
      data-done={done ?? undefined}
      aria-labelledby={`${id}-q`}
      className={cn('grid min-w-0 gap-5', className)}
      {...props}
    >
      <div id={`${id}-q`} className="max-w-[56ch] font-semibold text-lg">
        {q.question}
      </div>
      {q.given}

      {q.kind === 'choice' ? (
        <RadioGroup value={value} onValueChange={(v) => setValue(v as string)} aria-labelledby={`${id}-q`}>
          {q.options.map((o) => (
            <RadioCard
              key={o.id}
              value={o.id}
              title={<span className="font-normal">{o.label}</span>}
              disabled={done !== null && o.id !== q.answer}
              className={cn(
                done &&
                  o.id === q.answer &&
                  'has-data-checked:border-success has-data-checked:bg-success-soft [&_[data-slot=radio-group-indicator]]:bg-success [&_[data-slot=radio-group-item]]:data-checked:border-success',
                wrong &&
                  o.id === value &&
                  'has-data-checked:border-destructive has-data-checked:bg-destructive-soft [&_[data-slot=radio-group-indicator]]:bg-destructive [&_[data-slot=radio-group-item]]:data-checked:border-destructive',
              )}
            />
          ))}
        </RadioGroup>
      ) : (
        <Textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && value.trim() && !done) check()
          }}
          readOnly={done !== null}
          aria-labelledby={`${id}-q`}
          aria-invalid={wrong || undefined}
          placeholder={q.placeholder}
          spellCheck={!q.code}
          rows={q.code ? 5 : 3}
          className={cn('max-h-96', q.code && 'whitespace-pre bg-sunken font-mono')}
        />
      )}

      {hint && !done && (
        <p className="flex max-w-[60ch] gap-2.5 text-sm">
          <LightbulbIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>{q.hint}</span>
        </p>
      )}

      <div aria-live="polite" className="empty:hidden">
        {wrong && (
          <div className="flex max-w-[60ch] gap-2.5 text-sm">
            <XCircleIcon weight="fill" className="mt-0.5 size-4 shrink-0 text-destructive-text" aria-hidden />
            <p>
              <span className="font-medium">Not this one.</span>{' '}
              <span className="text-muted-foreground">
                {why ?? 'Look at it once more and change your answer.'}
              </span>
            </p>
          </div>
        )}
        {done && (
          <div className="flex max-w-[60ch] gap-2.5 text-sm">
            <CheckCircleIcon weight="fill" className="mt-0.5 size-4 shrink-0 text-success-text" aria-hidden />
            <div className="grid gap-1.5">
              <p className="font-medium">
                {done === 'shown'
                  ? 'This is the answer.'
                  : tries === 0
                    ? 'Right, on the first try.'
                    : 'Right.'}
              </p>
              <div className="text-muted-foreground">{q.explanation}</div>
            </div>
          </div>
        )}
      </div>

      {done ? (
        after && <div>{after}</div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={check} disabled={!value.trim() || wrong}>
            Check answer
          </Button>
          {q.hint && !hint && (
            <Button variant="ghost" onClick={() => setHint(true)}>
              Show a hint
            </Button>
          )}
          {tries >= 2 && (
            <Button variant="ghost" onClick={show}>
              Show the answer
            </Button>
          )}
        </div>
      )}
    </section>
  )
}

export interface QuizProps extends Omit<ComponentProps<'section'>, 'title' | 'children'> {
  title?: string
  questions: ExerciseQuestion[]
  /** What to do after the last question. */
  after?: ReactNode
  /** Called when the last question is behind the person, with the ones they needed the answer for. */
  onFinish?: (missed: string[]) => void
}

/** A few questions in a row, one at a time. Ends with what to look at again, not with a grade. */
export function Quiz({ title, questions, after, onFinish, className, ...props }: QuizProps) {
  const [round, setRound] = useState({ queue: questions, at: 0, no: 1 })
  const [results, setResults] = useState<Record<string, ExerciseResult>>({})
  const q = round.queue[round.at]
  const missed = questions.filter((x) => results[x.id] === 'shown')
  const solved = questions.length - missed.length
  const next = () => {
    setRound({ ...round, at: round.at + 1 })
    if (round.at + 1 === round.queue.length) onFinish?.(missed.map((x) => x.id))
  }

  return (
    <section
      data-slot="quiz"
      aria-label={title ?? 'Quiz'}
      className={cn('grid min-w-0 gap-6', className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-6 text-sm">
        {title && <h2 className="font-semibold">{title}</h2>}
        <p className="text-muted-foreground tabular-nums">
          {q ? `Question ${round.at + 1} of ${round.queue.length}` : 'Finished'}
        </p>
      </div>
      <div aria-hidden className="-mt-3 flex gap-1">
        {round.queue.map((x, i) => (
          <span
            key={x.id}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors duration-panel',
              i < round.at || (i === round.at && results[x.id]) ? 'bg-active' : 'bg-muted',
            )}
          />
        ))}
      </div>
      {q ? (
        <Exercise
          key={`${round.no}-${q.id}`}
          question={q}
          onDone={(result) => setResults((all) => ({ ...all, [q.id]: result }))}
          after={
            <Button onClick={next}>
              {round.at + 1 < round.queue.length ? 'Next question' : 'See how it went'}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5">
          <p className="type-display text-3xl">
            {missed.length === 0
              ? `All ${questions.length} answered.`
              : `${solved} of ${questions.length} answered on your own.`}
          </p>
          {missed.length > 0 && (
            <div>
              <p className="text-muted-foreground text-sm">Worth another look:</p>
              <ul className="mt-2 divide-y border-y text-sm">
                {missed.map((x) => (
                  <li key={x.id} className="py-2.5">
                    {x.question}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {missed.length > 0 && (
              <Button
                variant={after ? 'secondary' : 'primary'}
                onClick={() => setRound({ queue: missed, at: 0, no: round.no + 1 })}
              >
                {missed.length === 1 ? 'Try that one again' : `Try those ${missed.length} again`}
              </Button>
            )}
            {after}
          </div>
        </div>
      )}
    </section>
  )
}
