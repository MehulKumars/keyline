'use client'

import { Usage, type UsageItem } from '@/components/blocks/usage'
import { Toaster, toast } from '@/components/ui/toast'

const from = new Date(2027, 0, 1)
const reset = new Date(2027, 1, 1)
const hours = (n: number) => `${n} h`
const gigabytes = (n: number) => `${n} GB`

const radio: UsageItem[] = [
  {
    id: 'audio',
    label: 'Transcribed audio',
    used: 31,
    limit: 40,
    format: hours,
    atLimit: 'new recordings wait until the first of the month. Nothing is lost.',
    parts: [
      { label: 'Morning programme', amount: 17 },
      { label: 'Council meetings', amount: 9 },
      { label: 'Field recordings', amount: 5 },
    ],
  },
  {
    id: 'export',
    label: 'Subtitle files',
    used: 64,
    limit: 300,
    atLimit: 'you can still read them here, only downloads stop.',
  },
  {
    id: 'storage',
    label: 'Storage',
    used: 188,
    limit: 250,
    format: gigabytes,
    stays: true,
    atLimit: 'uploads stop until you delete something or change the plan.',
    parts: [
      { label: 'Original sound', amount: 171 },
      { label: 'Exports', amount: 17 },
    ],
  },
]

/** A local radio station on the 17th: the tick shows today, so half used can still be too fast. */
export function RadioStation() {
  return (
    <div className="mx-auto w-full max-w-4xl">
      <Usage
        plan="Newsroom"
        from={from}
        reset={reset}
        now={new Date(2027, 0, 17, 9)}
        items={radio}
        onChangePlan={() => toast('Opening the plans')}
      />
      <Toaster />
    </div>
  )
}

export function LimitReached() {
  return (
    <Usage
      className="mx-auto max-w-2xl"
      plan="Free"
      from={from}
      reset={reset}
      now={new Date(2027, 0, 24, 9)}
      onChangePlan={() => {}}
      items={[
        {
          id: 'maps',
          label: 'Printed maps',
          used: 10,
          limit: 10,
          atLimit: 'You can go on drawing. Printing works again on 1 February.',
        },
      ]}
    />
  )
}

export function Loading() {
  return <Usage className="mx-auto max-w-4xl" plan="Newsroom" from={from} reset={reset} items={[]} loading />
}
