'use client'

import { useRef, useState } from 'react'
import { PullRefresh } from '@/components/ui/pull-refresh'
import { PhoneFrame } from '@/components/ui/safe-area'

const lines = [
  ['4', 'Harbour', 2],
  ['11', 'University hospital', 3],
  ['4', 'North cemetery', 6],
  ['N2', 'Ring road, both ways', 8],
  ['11', 'Football ground', 9],
  ['7', 'Botanical garden by way of the old town', 12],
  ['4', 'Harbour', 14],
  ['11', 'University hospital', 17],
] as const

const wait = () => new Promise((done) => setTimeout(done, 1400))

function Departures({ breaks = false }: { breaks?: boolean }) {
  const [passed, setPassed] = useState(0)
  const tries = useRef(0)
  return (
    <PhoneFrame time="18:04">
      <header className="z-10 border-b bg-background px-5 pt-[var(--safe-top)] pb-3">
        <h1 className="type-display pt-3 text-2xl">Kastanien square</h1>
        <p className="text-muted-foreground text-sm">Pull the list down for new times</p>
      </header>
      <PullRefresh
        busy="Asking the stop"
        failed="No answer from the stop. These times are from 18:04."
        onRefresh={async () => {
          await wait()
          tries.current += 1
          // The first try fails in the second demo, the next one works.
          if (breaks && tries.current === 1) throw new Error('offline')
          setPassed((n) => (n + 1) % 3)
        }}
      >
        <ul className="divide-y divide-border px-5 pb-10">
          {lines.slice(passed).map(([line, to, minutes]) => (
            <li key={`${line}-${to}-${minutes}`} className="flex min-h-16 items-center gap-4 py-2">
              <span className="w-10 shrink-0 font-semibold text-lg tabular-nums">{line}</span>
              <span className="min-w-0 flex-1 text-pretty">{to}</span>
              <span className="shrink-0 tabular-nums">{Math.max(1, minutes - passed * 2)} min</span>
            </li>
          ))}
        </ul>
      </PullRefresh>
    </PhoneFrame>
  )
}

/** Pull with a finger. With a keyboard, press Tab and use the button that appears. */
export function TramStop() {
  return <Departures />
}

/** The first refresh fails: the old times stay, with a way to try again. */
export function NoAnswer() {
  return <Departures breaks />
}
