'use client'

import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { RadioCard, RadioGroup } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

type Base = {
  id: string
  /** The question, as one sentence. */
  ask: string
  /** Only when the question needs it. */
  help?: ReactNode
  required?: boolean
}

export type SurveyQuestion = Base &
  (
    | { type: 'one'; options: { value: string; label: string; description?: string }[] }
    | { type: 'many'; options: { value: string; label: string }[]; most?: number }
    | { type: 'scale'; from: number; to: number; low: string; high: string }
    | { type: 'text'; placeholder?: string; limit?: number }
  )
export type SurveyAnswers = Record<string, string | string[]>

const answered = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value.length > 0 : !!value?.trim()

export interface SurveyProps {
  questions: SurveyQuestion[]
  /** `steps` shows one question at a time. `page` shows all of them, for up to about six short ones. */
  layout?: 'steps' | 'page'
  /** Answers from an earlier visit. It goes on at the first question without one. */
  saved?: SurveyAnswers
  /** Turns on "Save and finish later". Return a sentence to show it as a problem. */
  onSave?: (answers: SurveyAnswers) => Promise<string | undefined>
  onSend: (answers: SurveyAnswers) => Promise<string | undefined>
  sendLabel?: string
  /** Shown after sending. Say what happens with the answers. */
  thanks: ReactNode
  className?: string
}

/** Questions to people, with a way back and a way to stop and go on another day. */
export function Survey({
  questions,
  layout = 'steps',
  saved,
  onSave,
  onSend,
  sendLabel = 'Send answers',
  thanks,
  className,
}: SurveyProps) {
  const [answers, setAnswers] = useState<SurveyAnswers>(saved ?? {})
  const [step, setStep] = useState(() => {
    const open = questions.findIndex((q) => !answered(saved?.[q.id]))
    return saved && open > 0 ? open : 0
  })
  const [missing, setMissing] = useState<string[]>([])
  const [busy, setBusy] = useState<'save' | 'send'>()
  const [problem, setProblem] = useState<string>()
  const [ended, setEnded] = useState<'saved' | 'sent'>()
  const root = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  const id = useId()

  // A new question takes the focus, so the keyboard and a screen reader go along.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the question or the end changes
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    root.current?.querySelector<HTMLElement>('[data-focus]')?.focus()
  }, [step, ended, missing])

  const steps = layout === 'steps'
  const shown = steps ? questions.slice(step, step + 1) : questions
  const last = !steps || step === questions.length - 1
  const done = questions.filter((q) => answered(answers[q.id])).length

  const set = (question: string, value: string | string[]) => {
    setAnswers((now) => ({ ...now, [question]: value }))
    setMissing((now) => now.filter((m) => m !== question))
  }
  const go = (to: number) => {
    moved.current = true
    setMissing([])
    setStep(to)
  }
  const forward = async () => {
    const gaps = shown.filter((q) => q.required && !answered(answers[q.id])).map((q) => q.id)
    if (gaps.length) {
      setMissing(gaps)
      document.getElementById(`${id}-${gaps[0]}`)?.focus()
      return
    }
    if (!last) return go(step + 1)
    await finish('send')
  }
  const finish = async (how: 'save' | 'send') => {
    setBusy(how)
    setProblem(undefined)
    const answer = await (how === 'save' ? onSave?.(answers) : onSend(answers))
    setBusy(undefined)
    if (answer) return setProblem(answer)
    moved.current = true
    setEnded(how === 'save' ? 'saved' : 'sent')
  }

  if (ended)
    return (
      <div ref={root} data-slot="survey" className={cn('grid w-full gap-4', className)}>
        <h2 data-focus tabIndex={-1} className="type-display text-2xl outline-none">
          {ended === 'sent' ? 'Your answers are in' : 'Saved for later'}
        </h2>
        <div className="max-w-[60ch] text-muted-foreground">
          {ended === 'sent'
            ? thanks
            : `${done} of ${questions.length} answered. Open the same link to go on where you stopped.`}
        </div>
        {ended === 'saved' && (
          <Button variant="outline" className="justify-self-start" onClick={() => setEnded(undefined)}>
            Go on now
          </Button>
        )}
      </div>
    )

  return (
    <div ref={root} data-slot="survey" className={cn('@container w-full', className)}>
      <form
        noValidate
        className="grid gap-8"
        onSubmit={(event) => {
          event.preventDefault()
          if (!busy) forward()
        }}
      >
        {steps && (
          <div className="grid gap-2">
            <p aria-live="polite" className="text-muted-foreground text-sm tabular-nums">
              Question {step + 1} of {questions.length}
            </p>
            <Progress aria-label="Survey" value={step} max={questions.length} />
          </div>
        )}

        <div className="grid gap-12">
          {shown.map((q) => {
            const value = answers[q.id]
            const isMissing = missing.includes(q.id)
            const many = Array.isArray(value) ? value : []
            const label = `${id}-${q.id}-ask`
            const about = cn(q.help && `${label}-help`, isMissing && `${label}-missing`) || undefined
            const Ask = steps ? 'h2' : 'h3'
            return (
              // biome-ignore lint/a11y/useSemanticElements: a legend cannot be laid out like the heading it is here
              <div
                key={q.id}
                role="group"
                id={`${id}-${q.id}`}
                data-focus={steps || undefined}
                tabIndex={-1}
                aria-labelledby={label}
                aria-describedby={about}
                className="grid gap-5 outline-none"
              >
                <div className="grid gap-1.5">
                  <Ask
                    id={label}
                    className={steps ? 'type-display text-balance text-2xl' : 'font-semibold text-lg'}
                  >
                    {q.ask}
                    {!q.required && (
                      <span className="font-normal font-sans text-muted-foreground text-sm"> Optional</span>
                    )}
                  </Ask>
                  {q.help && (
                    <p id={`${label}-help`} className="max-w-[60ch] text-muted-foreground text-sm">
                      {q.help}
                    </p>
                  )}
                </div>

                {q.type === 'one' && (
                  <RadioGroup
                    aria-labelledby={label}
                    value={typeof value === 'string' ? value : null}
                    onValueChange={(next) => next && set(q.id, next)}
                  >
                    {q.options.map((o) => (
                      <RadioCard key={o.value} value={o.value} title={o.label} description={o.description} />
                    ))}
                  </RadioGroup>
                )}
                {q.type === 'many' && (
                  <div className="grid gap-2.5">
                    {q.options.map((o) => {
                      const on = many.includes(o.value)
                      return (
                        // biome-ignore lint/a11y/noLabelWithoutControl: the checkbox inside is the control
                        <label
                          key={o.value}
                          className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border-strong bg-background px-3.5 py-2.5 text-sm transition-[border-color,background-color] duration-quick hover:border-input has-data-checked:border-active has-data-checked:bg-brand-soft has-data-disabled:cursor-not-allowed has-data-disabled:opacity-55"
                        >
                          <Checkbox
                            checked={on}
                            disabled={!on && q.most !== undefined && many.length >= q.most}
                            onCheckedChange={(next) =>
                              set(q.id, next ? [...many, o.value] : many.filter((v) => v !== o.value))
                            }
                          />
                          <span className="font-medium">{o.label}</span>
                        </label>
                      )
                    })}
                    {q.most !== undefined && (
                      <p role="status" className="text-muted-foreground text-sm tabular-nums">
                        {many.length} of {q.most} chosen
                      </p>
                    )}
                  </div>
                )}
                {q.type === 'scale' && (
                  <div className="grid gap-2">
                    <ToggleGroup
                      variant="plain"
                      aria-labelledby={label}
                      value={typeof value === 'string' ? [value] : []}
                      onValueChange={([next]) => next !== undefined && set(q.id, next)}
                      className={cn(
                        'grid auto-cols-fr grid-flow-col',
                        // A long scale is one ruler, so that all of it stays in one row on a phone.
                        q.to - q.from > 6
                          ? 'gap-0 *:not-first:-ml-px *:rounded-none *:first:rounded-l-md *:last:rounded-r-md'
                          : 'gap-1.5',
                      )}
                    >
                      {Array.from({ length: q.to - q.from + 1 }, (_, i) => String(q.from + i)).map(
                        (n, i, all) => (
                          <ToggleGroupItem
                            key={n}
                            value={n}
                            aria-label={
                              i === 0 ? `${n}, ${q.low}` : i === all.length - 1 ? `${n}, ${q.high}` : n
                            }
                            className="h-12 w-full min-w-0 border border-border-strong bg-background px-0 tabular-nums after:hidden focus-visible:z-1 data-pressed:z-1 data-pressed:border-active"
                          >
                            {n}
                          </ToggleGroupItem>
                        ),
                      )}
                    </ToggleGroup>
                    <p aria-hidden className="flex justify-between gap-6 text-muted-foreground text-sm">
                      <span>{q.low}</span>
                      <span className="text-right">{q.high}</span>
                    </p>
                  </div>
                )}
                {q.type === 'text' && (
                  <Textarea
                    aria-labelledby={label}
                    rows={4}
                    maxLength={q.limit}
                    placeholder={q.placeholder}
                    value={typeof value === 'string' ? value : ''}
                    onChange={(e) => set(q.id, e.target.value)}
                  />
                )}
                {isMissing && (
                  <p id={`${label}-missing`} role="alert" className="text-destructive-text text-sm">
                    {q.type === 'text' ? 'Write a few words to go on.' : 'Choose an answer to go on.'}
                  </p>
                )}
              </div>
            )
          })}
        </div>

        {problem && (
          <p role="alert" className="text-destructive-text text-sm">
            {problem}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {steps && step > 0 && (
            <Button type="button" variant="secondary" onClick={() => go(step - 1)}>
              Back
            </Button>
          )}
          <Button type="submit" loading={busy === 'send'}>
            {last ? sendLabel : 'Next'}
          </Button>
          {onSave && done > 0 && (
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground @md:ml-auto"
              loading={busy === 'save'}
              onClick={() => finish('save')}
            >
              Save and finish later
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
