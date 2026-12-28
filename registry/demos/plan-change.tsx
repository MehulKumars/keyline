'use client'

import { type ChangePlan, PlanChange, type PlanUsage } from '@/components/blocks/plan-change'

const plans: ChangePlan[] = [
  {
    id: 'solo',
    name: 'Solo',
    price: 900,
    about: 'One potter, one kiln.',
    includes: ['Firing log and glaze notes', 'Help by email'],
    limits: { people: 1, kilns: 1 },
  },
  {
    id: 'shared',
    name: 'Shared studio',
    price: 2900,
    about: 'Up to 12 people and 4 kilns.',
    includes: [
      'Firing log and glaze notes',
      'Help by email',
      'Shelf booking for members',
      'Firing alerts by text',
    ],
    limits: { people: 12, kilns: 4 },
  },
  {
    id: 'school',
    name: 'School',
    price: 7400,
    about: 'Any number of people, with classes.',
    includes: [
      'Firing log and glaze notes',
      'Help by email',
      'Shelf booking for members',
      'Firing alerts by text',
      'Class lists and attendance',
      'A phone number that is answered on weekdays',
    ],
  },
]

const usage: PlanUsage[] = [
  {
    key: 'people',
    used: 7,
    over: (n) => `${n} of your 7 people can no longer sign in. You choose who stays.`,
  },
  { key: 'kilns', used: 2, over: (n) => `${n} kiln stops recording. Its old firings stay readable.` },
]

const wait = () => new Promise((r) => setTimeout(r, 900))
const shared = {
  plans,
  usage,
  current: 'shared',
  period: { start: '2026-03-04', end: '2026-04-04' },
  today: '2026-03-16',
  paysWith: 'the card ending in 4417',
  className: 'max-w-4xl p-5 sm:p-8',
}

export function ToALargerPlan() {
  return (
    <PlanChange
      {...shared}
      defaultPlan="school"
      onChange={async () => {
        await wait()
        return undefined
      }}
    />
  )
}

export function ToASmallerPlan() {
  return (
    <PlanChange
      {...shared}
      defaultPlan="solo"
      onChange={async () => {
        await wait()
        return undefined
      }}
    />
  )
}

const refused =
  'The bank refused the payment, so you are still on Shared studio. Use another card under Billing.'

export function CardRefused() {
  return (
    <PlanChange
      {...shared}
      defaultPlan="school"
      defaultProblem={refused}
      onChange={async () => {
        await wait()
        return refused
      }}
    />
  )
}
