'use client'

import { CaretLeftIcon, CheckIcon, DropIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { PhoneStage } from '@/components/blocks/phone-stage'
import { HoldButton } from '@/components/motion/hold-button'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

export interface Plant {
  id: string
  name: string
  /** Days it can go without water. */
  every: number
  leaves: ReactNode
}

const stem = 'fill-none stroke-success'

/** Everything the three steps show. */
export const onboardingContent = {
  name: 'Windowsill',
  plants: [
    {
      id: 'basil',
      name: 'Basil',
      every: 2,
      leaves: (
        <>
          <path d="M40 70V36M40 58 26 46M40 58l14-12" className={stem} strokeWidth="3" />
          <path
            d="M40 38c-14-2-15-20 0-24 15 4 14 22 0 24ZM27 50c-12 2-17-9-11-17 10-1 15 7 11 17Zm26 0c12 2 17-9 11-17-10-1-15 7-11 17Z"
            className="fill-success"
          />
        </>
      ),
    },
    {
      id: 'cactus',
      name: 'Cactus',
      every: 21,
      leaves: (
        <>
          <path
            d="M40 72V24M40 56H26V42M40 48h14V34"
            className={stem}
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="15" r="5" className="fill-destructive" />
        </>
      ),
    },
    {
      id: 'fern',
      name: 'Fern',
      every: 3,
      leaves: (
        <path
          d="M40 72C38 40 26 24 10 26M40 72c0-36 0-46-6-60M40 72c2-32 14-48 30-46M40 72C34 50 20 44 6 50M40 72c6-22 20-28 34-22"
          className={stem}
          strokeWidth="5"
          strokeLinecap="round"
        />
      ),
    },
    {
      id: 'snake',
      name: 'Snake plant',
      every: 14,
      leaves: (
        <>
          <path
            d="M34 72C24 50 24 34 28 20c8 14 12 30 12 52ZM40 72c-2-30 0-48 6-64 6 18 6 40 2 64ZM48 72c0-18 6-30 14-38 2 16-2 28-8 38Z"
            className="fill-success"
          />
          <path
            d="M31 34l4 20M46 20v36M59 44l-6 18"
            className="fill-none stroke-success-soft"
            strokeWidth="2"
          />
        </>
      ),
    },
    {
      id: 'orchid',
      name: 'Orchid',
      every: 7,
      leaves: (
        <>
          <path d="M38 72C34 40 40 22 58 14" className={stem} strokeWidth="2.6" />
          <path
            d="M38 72C24 70 14 64 10 56c14-2 24 4 28 16Zm2 0c10-2 20-8 24-16-14-2-22 4-24 16Z"
            className="fill-success"
          />
          <g className="fill-brand">
            <circle cx="60" cy="14" r="8" />
            <circle cx="46" cy="22" r="7" />
            <circle cx="40" cy="36" r="6" />
          </g>
          <g className="fill-card">
            <circle cx="60" cy="14" r="2.6" />
            <circle cx="46" cy="22" r="2.2" />
            <circle cx="40" cy="36" r="2" />
          </g>
        </>
      ),
    },
    {
      id: 'chilli',
      name: 'Chilli',
      every: 2,
      leaves: (
        <>
          <path d="M40 72V30M40 50 24 36M40 46l18-14" className={stem} strokeWidth="3" />
          <path
            d="M40 32c-9-6-9-16 0-22 9 6 9 16 0 22ZM24 38c-10 0-14-8-12-16 9 0 13 7 12 16Zm34-6c0-10 6-15 14-15 1 9-5 15-14 15Z"
            className="fill-success"
          />
          <path
            d="M30 46c4 4 3 13-3 18-3-6-2-14 3-18Zm20-2c5 4 6 13 0 18-4-5-4-13 0-18Z"
            className="fill-destructive"
          />
        </>
      ),
    },
  ] as Plant[],
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
}

function Pot({ plant, wet, className }: { plant: Plant; wet?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 80 112" aria-hidden className={className}>
      {plant.leaves}
      <path d="M20 70h40l-5 38H25Z" className={wet ? 'fill-brand' : 'fill-foreground'} />
      <rect x="16" y="66" width="48" height="11" rx="2" className={wet ? 'fill-brand' : 'fill-foreground'} />
    </svg>
  )
}

/** The window fills with what the person picks. It stays through all steps, so nothing they did is lost. */
function Sill({ plants, wet }: { plants: Plant[]; wet: string[] }) {
  return (
    <div className="relative h-56 shrink-0 overflow-hidden bg-brand-soft">
      <div aria-hidden className="absolute inset-x-6 top-5 bottom-0 border-6 border-card bg-info-soft">
        <span className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-card" />
        <span className="absolute inset-x-0 top-[42%] h-1.5 bg-card" />
      </div>
      <ul
        aria-label="On your windowsill"
        className="absolute inset-x-5 bottom-4 flex items-end justify-center"
      >
        {plants.map((p) => (
          <li
            key={p.id}
            className="min-w-0 max-w-24 flex-1 origin-bottom transition-[opacity,scale] duration-base ease-out starting:scale-95 starting:opacity-0 motion-reduce:transition-opacity"
          >
            <Pot plant={p} wet={wet.includes(p.id)} className="block h-auto w-full" />
            <span className="sr-only">
              {p.name}
              {wet.includes(p.id) && ', watered'}
            </span>
          </li>
        ))}
      </ul>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-4 bg-card" />
    </div>
  )
}

/** Puts each plant on the days somebody is home, as far apart as it can bear. */
function plan(plants: Plant[], home: number[]) {
  const week = home.map((day) => ({ day, plants: [] as Plant[] }))
  for (const plant of plants) {
    let last: number | undefined
    week.forEach((slot, i) => {
      const next = week[i + 1]?.day ?? Number.POSITIVE_INFINITY
      if (last === undefined || (next - last > plant.every && slot.day - last >= plant.every / 2)) {
        slot.plants.push(plant)
        last = slot.day
      }
    })
  }
  return week.filter((slot) => slot.plants.length > 0)
}

export interface PhoneOnboardingProps {
  content?: typeof onboardingContent
  /** 0 picks plants, 1 picks days, 2 waters the first one. */
  step?: 0 | 1 | 2
  plants?: string[]
  onDone?: (answers: { plants: string[]; days: number[] }) => void
  className?: string
}

/** Three steps that leave something behind: plants on the sill, a plan, and the first one watered. */
export function PhoneOnboarding({
  content = onboardingContent,
  step: startStep = 0,
  plants: startPlants = [],
  onDone,
  className,
}: PhoneOnboardingProps) {
  const [step, setStep] = useState<number>(startStep)
  const [mine, setMine] = useState(startPlants)
  const [home, setHome] = useState(['1', '4', '6'])
  const [wet, setWet] = useState<string[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const shown = useRef(step)
  useEffect(() => {
    // Only when the person went on or back, not on the first look.
    if (shown.current !== step) heading.current?.focus()
    shown.current = step
  }, [step])

  const plants = mine.flatMap((id) => content.plants.find((p) => p.id === id) ?? [])
  const days = home.map(Number).sort((a, b) => a - b)
  const week = plan(plants, days)
  const first = [...plants].sort((a, b) => a.every - b.every)[0]
  const watered = Boolean(first && wet.includes(first.id))
  const next = first && week.find((slot) => slot.plants.includes(first))
  const name = first?.name.toLowerCase()
  const title = [
    'Which plants do you have?',
    'When are you home?',
    watered ? `The ${name} has had its water` : `Give the ${name} some water`,
  ][step]

  return (
    <div data-slot="phone-onboarding" className={cn('flex h-full min-h-0 flex-col bg-background', className)}>
      <Sill plants={plants} wet={wet} />
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-5 pt-5 pb-4">
        <h1 ref={heading} tabIndex={-1} className="type-display text-3xl outline-none">
          {title}
        </h1>

        {step === 0 && (
          <ul className="grid grid-cols-3 gap-2 pt-5">
            {content.plants.map((p) => {
              const on = mine.includes(p.id)
              return (
                <li key={p.id}>
                  {/* design-ok: the plant is the button */}
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setMine(on ? mine.filter((id) => id !== p.id) : [...mine, p.id])}
                    className={cn(
                      'pressable relative grid w-full justify-items-center gap-1.5 rounded-xl border-2 border-transparent bg-muted px-1 pt-3 pb-2 text-sm',
                      on && 'border-brand bg-brand-soft font-medium',
                    )}
                  >
                    <Pot plant={p} className="h-20" />
                    {p.name}
                    {on && (
                      <span className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full bg-brand text-brand-foreground">
                        <CheckIcon aria-hidden weight="bold" className="size-3" />
                      </span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {step === 1 && (
          <>
            <ToggleGroup
              variant="plain"
              multiple
              value={home}
              onValueChange={(chosen) => chosen.length > 0 && setHome([...chosen])}
              aria-label="Days you are home"
              className="mt-5 grid w-full shrink-0 grid-cols-7"
            >
              {content.days.map((day, i) => (
                <ToggleGroupItem
                  key={day}
                  value={String(i)}
                  className="h-control-lg min-w-0 bg-muted px-0 data-pressed:bg-brand data-pressed:text-brand-foreground"
                >
                  {day}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <h2 className="pt-6 pb-1 font-semibold text-base">Then this is your week</h2>
            <ul aria-live="polite" className="divide-y divide-border">
              {week.map((slot) => (
                <li key={slot.day} className="flex min-h-13 items-center gap-3 py-2">
                  <span className="w-10 shrink-0 font-medium">{content.days[slot.day]}</span>
                  <span className="min-w-0 text-muted-foreground">
                    {slot.plants.map((p) => p.name).join(', ')}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}

        {step === 2 && first && (
          <>
            <p className="pt-2 text-muted-foreground">
              {watered
                ? `We tell you on ${content.days[next?.day ?? 0]} when it is thirsty again. Nothing to do until then.`
                : 'About half a glass, until the soil feels damp. It is the thirstiest one you have.'}
            </p>
            {!watered && (
              <div className="mt-auto pt-6">
                <HoldButton
                  size="lg"
                  hint="Keep pouring"
                  onConfirm={() => setWet([...wet, first.id])}
                  className="w-full"
                >
                  <DropIcon weight="fill" /> Hold to say it is done
                </HoldButton>
              </div>
            )}
          </>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2 px-5 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {step > 0 && !watered && (
          <Button variant="secondary" size="icon-lg" aria-label="Back" onClick={() => setStep(step - 1)}>
            <CaretLeftIcon />
          </Button>
        )}
        {step < 2 ? (
          <Button
            size="lg"
            className="min-w-0 flex-1"
            disabled={plants.length === 0}
            onClick={() => setStep(step + 1)}
          >
            {step === 1
              ? 'Use this week'
              : plants.length === 0
                ? 'Pick at least one'
                : `Go on with ${plants.length} ${plants.length === 1 ? 'plant' : 'plants'}`}
          </Button>
        ) : (
          <Button
            size="lg"
            variant={watered ? 'primary' : 'secondary'}
            className="min-w-0 flex-1"
            onClick={() => onDone?.({ plants: mine, days })}
          >
            {watered ? 'Open my windowsill' : 'I will do it later'}
          </Button>
        )}
      </div>
    </div>
  )
}

/** The three steps next to each other. Each one works. */
export function PhoneOnboardingScreens() {
  const plants = ['basil', 'snake', 'orchid', 'cactus']
  return (
    <PhoneStage
      screens={[
        {
          label: 'Put your plants on the sill',
          render: () => <PhoneOnboarding plants={['basil', 'snake', 'orchid']} />,
        },
        { label: 'Say when you are home', render: () => <PhoneOnboarding step={1} plants={plants} /> },
        { label: 'Water the first one', render: () => <PhoneOnboarding step={2} plants={plants} /> },
      ]}
    />
  )
}
