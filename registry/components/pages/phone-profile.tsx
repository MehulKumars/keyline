'use client'

import { BinocularsIcon, GearSixIcon, ShareNetworkIcon } from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { type PhoneFrameRef, PhoneStage } from '@/components/blocks/phone-stage'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { Empty, EmptyActions, EmptyDescription, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/cn'

export interface Sighting {
  id: string
  bird: string
  place: string
  when: string
  /** Seen for the first time ever by this person. */
  first?: boolean
}

export interface ProfilePerson {
  name: string
  /** Where they usually are. */
  place: string
  about?: string
  /** New kinds of birds in each month of the year, January first. */
  months: number[]
  sightings: Sighting[]
  following?: number
}

export const profilePeople = {
  own: {
    name: 'Hedda Lindqvist',
    place: 'Öland, Sweden',
    about: 'Mornings at the south tip, in any weather. Still looking for a hoopoe.',
    months: [31, 9, 14, 28, 33, 6, 3, 5, 11, 8, 2, 4],
    following: 12,
    sightings: [
      { id: '1', bird: 'Waxwing', place: 'Rowan by the school', when: 'Today', first: true },
      { id: '2', bird: 'White-tailed eagle', place: 'Södra udden', when: 'Yesterday' },
      { id: '3', bird: 'Long-tailed duck', place: 'Harbour wall', when: '21 December' },
      { id: '4', bird: 'Short-eared owl', place: 'Alvaret, north side', when: '14 December', first: true },
      { id: '5', bird: 'Common crossbill', place: 'Pines at Ottenby', when: '9 December' },
    ],
  },
  other: {
    name: 'Teodor Iversen-Achterberg',
    place: 'Texel, the Netherlands',
    about: 'Gulls, mostly. Ask me about gulls.',
    months: [22, 12, 17, 21, 19, 4, 2, 9, 16, 13, 6, 1],
    sightings: [
      { id: '1', bird: 'Iceland gull', place: 'Oudeschild harbour', when: 'Today' },
      { id: '2', bird: 'Purple sandpiper', place: 'Third breakwater', when: 'Sunday' },
      { id: '3', bird: 'Snow bunting', place: 'De Hors', when: '18 December', first: true },
      { id: '4', bird: 'Brent goose', place: 'Polder Waalenburg', when: '16 December' },
    ],
  },
  fresh: {
    name: 'Ines Baptista',
    place: 'Setúbal, Portugal',
    months: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    sightings: [],
  },
} satisfies Record<string, ProfilePerson>

const LETTERS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** One stroke per kind of bird, stacked by month, like a tally in a notebook. */
function Tally({ months }: { months: number[] }) {
  const most = Math.max(...months, 1)
  return (
    <ol aria-label="New kinds by month" className="grid grid-cols-12 gap-1">
      {months.map((n, i) => (
        <li key={LETTERS[i]} className="grid gap-1 text-center text-xs">
          <span className="sr-only">
            {LETTERS[i]}: {n}
          </span>
          <span aria-hidden className="flex h-24 items-end">
            <span
              className={cn('w-full rounded-xs bg-brand', n === 0 && 'bg-border-strong')}
              style={{ height: n === 0 ? 2 : `${(n / most) * 100}%` }}
            />
          </span>
          <span aria-hidden className="text-muted-foreground">
            {LETTERS[i]?.[0]}
          </span>
        </li>
      ))}
    </ol>
  )
}

export interface PhoneProfileProps {
  person: ProfilePerson
  /** Your own page can be edited, somebody else's can be followed. */
  own?: boolean
  onSave?: (person: ProfilePerson) => void
  /** The box the drawer opens in. Leave it out to use the window. */
  frame?: PhoneFrameRef
  className?: string
}

/** One person: who, what they did this year, and the latest. Fills its parent. */
export function PhoneProfile({ person: start, own = false, onSave, frame, className }: PhoneProfileProps) {
  const [person, setPerson] = useState(start)
  const [draft, setDraft] = useState(start)
  const [editing, setEditing] = useState(false)
  const [follows, setFollows] = useState(false)
  const total = person.months.reduce((sum, n) => sum + n, 0)
  const given = person.name.split(' ')[0]

  function save(event: FormEvent) {
    event.preventDefault()
    if (!draft.name.trim()) return
    setPerson(draft)
    onSave?.(draft)
    setEditing(false)
  }

  return (
    <div data-slot="phone-profile" className={cn('flex h-full min-h-0 flex-col bg-background', className)}>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <header className="flex items-start gap-4">
          <Avatar name={person.name} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="wrap-break-word font-semibold text-xl">{person.name}</h1>
            <p className="text-muted-foreground text-sm">{person.place}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={own ? 'Settings' : `Share ${given}’s page`}
            className="-mr-2"
          >
            {own ? <GearSixIcon /> : <ShareNetworkIcon />}
          </Button>
        </header>
        {person.about && <p className="pt-4">{person.about}</p>}
        <div className="pt-4">
          {own ? (
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => {
                setDraft(person)
                setEditing(true)
              }}
            >
              {person.about ? 'Edit your page' : 'Say something about yourself'}
            </Button>
          ) : (
            <Button
              variant={follows ? 'secondary' : 'primary'}
              className="w-full"
              aria-pressed={follows}
              onClick={() => setFollows(!follows)}
            >
              {follows ? `You follow ${given}` : `Follow ${given}`}
            </Button>
          )}
        </div>

        {total > 0 ? (
          <>
            <section aria-label="This year" className="pt-8">
              <p className="flex items-baseline gap-2 pb-4">
                <span className="type-display text-5xl tabular-nums">{total}</span>
                <span className="text-muted-foreground">kinds of birds this year</span>
              </p>
              <Tally months={person.months} />
            </section>
            <section aria-label="Latest" className="pt-8">
              <h2 className="font-semibold text-base">Latest</h2>
              <ul className="divide-y divide-border">
                {person.sightings.map((s) => (
                  <li key={s.id} className="flex items-baseline gap-3 py-3">
                    <span className="grid min-w-0 flex-1">
                      <span className="font-medium">{s.bird}</span>
                      <span className="truncate text-muted-foreground text-sm">
                        {s.first ? `First one ever, ${s.place}` : s.place}
                      </span>
                    </span>
                    <span className="shrink-0 text-muted-foreground text-sm">{s.when}</span>
                  </li>
                ))}
              </ul>
            </section>
          </>
        ) : (
          <Empty className="mt-8 rounded-xl bg-muted">
            <EmptyMedia>
              <BinocularsIcon />
            </EmptyMedia>
            <EmptyTitle as="h2">{own ? 'Your year starts with one bird' : 'No birds yet'}</EmptyTitle>
            <EmptyDescription>
              {own
                ? 'A sparrow at the window counts. Your months and latest birds will stand here.'
                : `When ${given} writes one down, it is here.`}
            </EmptyDescription>
            {own && (
              <EmptyActions>
                <Button size="lg">Write down a bird</Button>
              </EmptyActions>
            )}
          </Empty>
        )}
      </div>

      <Drawer open={editing} onOpenChange={setEditing}>
        <DrawerContent container={frame} className="max-h-[calc(100%-2rem)]">
          <form onSubmit={save} className="flex min-h-0 flex-1 flex-col">
            <DrawerHeader>
              <DrawerTitle>Your page</DrawerTitle>
              <DrawerDescription>Everyone who follows you sees this.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody className="grid content-start gap-4 pb-2">
              <Field>
                <FieldLabel>Name</FieldLabel>
                <Input
                  autoComplete="name"
                  value={draft.name}
                  onValueChange={(name) => setDraft({ ...draft, name })}
                  className="h-control-lg"
                />
              </Field>
              <Field>
                <FieldLabel>Where you watch</FieldLabel>
                <Input
                  value={draft.place}
                  onValueChange={(place) => setDraft({ ...draft, place })}
                  className="h-control-lg"
                />
                <FieldDescription>An area is enough. Nests stay secret.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel>About you</FieldLabel>
                <Textarea
                  rows={3}
                  value={draft.about ?? ''}
                  onChange={(event) => setDraft({ ...draft, about: event.currentTarget.value })}
                />
              </Field>
            </DrawerBody>
            <DrawerFooter>
              <Button size="lg" type="submit" disabled={!draft.name.trim()}>
                Save
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

/** Your own page, somebody else's, and the first day. */
export function PhoneProfileScreens() {
  return (
    <PhoneStage
      screens={[
        { label: 'Your own page', render: (f) => <PhoneProfile own person={profilePeople.own} frame={f} /> },
        { label: 'Somebody else’s', render: (f) => <PhoneProfile person={profilePeople.other} frame={f} /> },
        {
          label: 'The first day',
          render: (f) => <PhoneProfile own person={profilePeople.fresh} frame={f} />,
        },
      ]}
    />
  )
}
