'use client'

import { BookmarkSimpleIcon, CaretLeftIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { PhoneStage } from '@/components/blocks/phone-stage'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cn } from '@/lib/cn'

export interface DetailDay {
  id: string
  /** Short, for the row of days: "Sat". */
  day: string
  date: string
  /** Who has it then. Without it the day is free. */
  taken?: string
}

function CargoBike() {
  return (
    <svg
      viewBox="0 0 376 300"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label="A cargo bike with a wooden box in front, parked by a wall"
      className="size-full"
    >
      <rect width="376" height="300" className="fill-brand-soft" />
      <path
        d="M0 40h376M0 84h376M0 128h376M0 172h376M50 0v40M150 0v40M250 0v40M350 0v40M0 40v44M100 40v44M200 40v44M300 40v44M50 84v44M150 84v44M250 84v44M350 84v44M0 128v44M100 128v44M200 128v44M300 128v44M50 172v50M150 172v50M250 172v50M350 172v50"
        className="fill-none stroke-brand-line"
        strokeWidth="2"
      />
      <rect y="222" width="376" height="78" className="fill-muted" />
      <path d="M0 222h376" className="stroke-border-strong" strokeWidth="3" />
      <ellipse cx="196" cy="264" rx="152" ry="7" className="fill-border-strong" />
      <g className="fill-none stroke-foreground" strokeWidth="6">
        <circle cx="296" cy="218" r="42" />
        <circle cx="86" cy="230" r="30" />
      </g>
      <g className="stroke-foreground" strokeWidth="1.4">
        <path d="M296 176v84M254 218h84M266 188l60 60M326 188l-60 60M86 200v60M56 230h60M65 209l42 42M107 209l-42 42" />
      </g>
      <g className="fill-none stroke-brand" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M86 230h38l86 6 38-18h48M248 218l-22-84M248 218l24-92M272 132l24 86M210 236l18-94" />
      </g>
      <path d="M78 136h116l-14 84H92Z" className="fill-warning" />
      <path
        d="M82 156h108M85 178h102M88 200h95"
        className="fill-none stroke-foreground opacity-40"
        strokeWidth="2"
      />
      <path d="M72 130h128v9H72Z" className="fill-foreground" />
      <path
        d="M227 134l-4-20-22-6M256 112h34"
        className="fill-none stroke-foreground"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path d="M250 104h44c4 0 5 9 0 10l-34 3c-8 0-14-13-10-13Z" className="fill-foreground" />
      <circle cx="248" cy="219" r="11" className="fill-foreground" />
      <path d="M248 219l12 22m-5 1h12" className="stroke-foreground" strokeWidth="5" strokeLinecap="round" />
      <path d="M104 136c2-30 20-40 34-26 12-16 34-6 32 26Z" className="fill-success" />
      <path
        d="M120 136c4-20 8-24 18-26M150 136c0-14 4-20 10-22"
        className="fill-none stroke-success-soft"
        strokeWidth="2"
      />
    </svg>
  )
}

/** Everything on the screen. */
export const detailContent = {
  title: 'Cargo bike with a box',
  text: 'Carries two children or a small washing machine. The brakes are new since November. It pulls a little to the left, you get used to it after one street.',
  owner: 'Wanda Krol',
  ownerNote: 'Lends it to neighbours since 2023',
  price: 6,
  unit: '€ a day',
  picture: (<CargoBike />) as ReactNode,
  facts: [
    { name: 'Pick up', value: 'Lindenstraat 40, shed on the left' },
    { name: 'From and until', value: '8:00 to 21:00' },
    { name: 'Carries', value: '80 kg in the box' },
    { name: 'Fits riders', value: '1.60 to 1.95 m' },
    { name: 'Comes with', value: 'Lock, rain cover, two straps' },
    { name: 'If it breaks', value: 'Call Wanda. The repair is hers, unless you hit something.' },
  ],
  days: [
    { id: 'mon', day: 'Mon', date: '28', taken: 'Ruben' },
    { id: 'tue', day: 'Tue', date: '29' },
    { id: 'wed', day: 'Wed', date: '30' },
    { id: 'thu', day: 'Thu', date: '31', taken: 'Wanda' },
    { id: 'fri', day: 'Fri', date: '1', taken: 'Wanda' },
    { id: 'sat', day: 'Sat', date: '2' },
    { id: 'sun', day: 'Sun', date: '3' },
  ] as DetailDay[],
}

export interface PhoneDetailProps {
  content?: typeof detailContent
  /** Ids of days that are chosen at the start. */
  days?: string[]
  /** Asked for already. */
  sent?: boolean
  onBack?: () => void
  /** Resolve with false when somebody else was faster. */
  onAsk?: (days: string[]) => Promise<boolean>
  className?: string
}

/** One thing: its picture, what to know, and one action that stays under the thumb. Fills its parent. */
export function PhoneDetail({
  content = detailContent,
  days: startDays = [],
  sent = false,
  onBack,
  onAsk = () => new Promise((resolve) => setTimeout(() => resolve(true), 900)),
  className,
}: PhoneDetailProps) {
  const [days, setDays] = useState(startDays)
  const [state, setState] = useState<'choosing' | 'sending' | 'sent' | 'gone'>(sent ? 'sent' : 'choosing')
  const [saved, setSaved] = useState(false)
  const [past, setPast] = useState(false)
  const chosen = content.days.filter((d) => days.includes(d.id))
  const names = new Intl.ListFormat('en').format(chosen.map((d) => `${d.day} ${d.date}`))

  return (
    <div
      data-slot="phone-detail"
      className={cn('relative flex h-full min-h-0 flex-col bg-background', className)}
    >
      <header
        className={cn(
          'absolute inset-x-0 top-0 z-10 flex items-center gap-2 border-transparent border-b px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 transition-colors duration-quick',
          past && 'border-border bg-background',
        )}
      >
        <Button
          variant={past ? 'ghost' : 'secondary'}
          size="icon-lg"
          aria-label="Back"
          className={cn('rounded-full', !past && 'bg-background')}
          onClick={onBack}
        >
          <CaretLeftIcon />
        </Button>
        <p
          aria-hidden
          className={cn('min-w-0 flex-1 truncate text-center font-semibold', !past && 'invisible')}
        >
          {content.title}
        </p>
        <Button
          variant={past ? 'ghost' : 'secondary'}
          size="icon-lg"
          aria-label="Save"
          aria-pressed={saved}
          className={cn('rounded-full', !past && 'bg-background', saved && 'text-brand-text')}
          onClick={() => setSaved(!saved)}
        >
          <BookmarkSimpleIcon weight={saved ? 'fill' : 'regular'} />
        </Button>
      </header>

      <div
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        onScroll={(event) => setPast(event.currentTarget.scrollTop > 210)}
      >
        <div className="h-72">{content.picture}</div>
        <div className="px-5 pt-5 pb-8">
          <h1 className="type-display text-3xl">{content.title}</h1>
          <div className="flex items-center gap-3 pt-4">
            <Avatar name={content.owner} />
            <p className="grid min-w-0 text-sm">
              <span className="font-medium">{content.owner}</span>
              <span className="truncate text-muted-foreground">{content.ownerNote}</span>
            </p>
          </div>

          <h2 className="pt-6 pb-2 font-semibold text-base">
            {state === 'sent' ? 'Your days' : 'Which days?'}
          </h2>
          <ToggleGroup
            variant="plain"
            multiple
            aria-label="Days"
            value={days}
            onValueChange={(next) => {
              setDays([...next])
              setState('choosing')
            }}
            className="grid grid-cols-7"
          >
            {content.days.map((d) => (
              <ToggleGroupItem
                key={d.id}
                value={d.id}
                disabled={
                  Boolean(d.taken) || state === 'sending' || (state === 'sent' && !days.includes(d.id))
                }
                aria-label={`${d.day} ${d.date}${d.taken ? `, ${d.taken} has it` : ''}`}
                className={cn(
                  'h-15 min-w-0 flex-col gap-0 border border-input px-0 text-foreground data-pressed:border-brand data-pressed:bg-brand data-pressed:text-brand-foreground',
                  d.taken && 'border-transparent bg-muted line-through',
                )}
              >
                <span className="font-normal text-xs">{d.day}</span>
                <span className="font-semibold text-base tabular-nums">{d.date}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <p className="pt-6">{content.text}</p>
          <DescriptionList className="pt-4">
            {content.facts.map((f) => (
              <DescriptionItem key={f.name} term={f.name}>
                {f.value}
              </DescriptionItem>
            ))}
          </DescriptionList>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4 border-t bg-background px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {state === 'sent' ? (
          <>
            <p role="status" className="grid min-w-0 flex-1 text-sm">
              <span className="font-semibold text-base">{content.owner.split(' ')[0]} has your question</span>
              <span className="truncate text-muted-foreground">For {names}. You pay at the shed.</span>
            </p>
            <Button variant="secondary" size="lg" onClick={() => setState('choosing')}>
              Change
            </Button>
          </>
        ) : (
          <>
            <p className="grid text-sm" aria-live="polite">
              <span className="font-semibold text-base tabular-nums">
                {content.price * Math.max(1, chosen.length)} {chosen.length > 1 ? '€' : content.unit}
              </span>
              <span className="text-muted-foreground">
                {state === 'gone'
                  ? 'Just taken'
                  : chosen.length > 1
                    ? `for ${chosen.length} days`
                    : chosen.length === 1
                      ? names
                      : 'Pay at pick up'}
              </span>
            </p>
            <Button
              size="lg"
              className="min-w-0 flex-1"
              disabled={!chosen.length}
              loading={state === 'sending'}
              onClick={async () => {
                setState('sending')
                setState((await onAsk(days)) ? 'sent' : 'gone')
              }}
            >
              {chosen.length ? `Ask ${content.owner.split(' ')[0]}` : 'Choose a day'}
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

/** Just opened, days chosen, and asked. */
export function PhoneDetailScreens() {
  return (
    <PhoneStage
      screens={[
        { label: 'Just opened', render: () => <PhoneDetail /> },
        { label: 'Two days chosen', render: () => <PhoneDetail days={['sat', 'sun']} /> },
        { label: 'Asked', render: () => <PhoneDetail days={['wed']} sent /> },
      ]}
    />
  )
}
