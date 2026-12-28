import { useState } from 'react'
import { LoadingScreen, type LoadJob, useLoading } from '@/components/blocks/loading-screen'
import { StairScene, TracksScene } from '@/components/pages/game-scenes'

/** Stands in for a real download: it reports as its pieces arrive. */
const pieces = (count: number, each: number) => async (report: (share: number) => void) => {
  for (let i = 1; i <= count; i++) {
    await new Promise((r) => setTimeout(r, each))
    report(i / count)
  }
}
const JOBS: LoadJob[] = [
  { label: 'Reading the second floor', what: 'The second floor', weight: 48, run: pieces(12, 160) },
  { label: 'Putting the rooms in order', what: 'The order of the rooms', weight: 9, run: pieces(3, 200) },
  { label: 'Loading steps and doors', what: 'The sound of steps and doors', weight: 21, run: pieces(6, 160) },
]
const TIPS = [
  'Turning the lamp down saves oil. It also makes the edges of the room harder to read.',
  'Doors you closed stay closed. If one is open, you did not open it.',
  'Kneeling is slower and quieter. Boards near the wall do not creak.',
]

function Night({ again }: { again: () => void }) {
  const load = useLoading(JOBS)
  return (
    <LoadingScreen
      className="dark"
      title="Third night, the second floor"
      line="You left the lamp with Ines and went back for the list. The stair door was locked behind you."
      media={<StairScene />}
      tips={TIPS}
      value={load.value}
      step={load.step}
      ready={load.ready}
      onStart={again}
    />
  )
}

/** Three real jobs, counted by their size. Start runs it once more. */
export function BeforeALevel() {
  const [round, setRound] = useState(0)
  return <Night key={round} again={() => setRound(round + 1)} />
}

/** A part of the level did not arrive. */
export function SomethingIsMissing() {
  const [failed, setFailed] = useState(true)
  return (
    <LoadingScreen
      className="dark min-h-96"
      title="The marshalling yard"
      media={<TracksScene />}
      value={null}
      step="Loading the yard"
      failed={failed ? 'The yard' : undefined}
      onRetry={() => setFailed(false)}
    />
  )
}
