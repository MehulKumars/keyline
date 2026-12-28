import { useState } from 'react'
import { type SaveSlot, SaveSlots } from '@/components/blocks/save-slots'
import { BoatScene, HallScene, HouseScene, StairScene } from '@/components/pages/game-scenes'

const SAVES: SaveSlot[] = [
  {
    id: 'auto',
    save: {
      place: 'Third night, the hall',
      picture: <HallScene />,
      played: '6 h 12 min',
      when: 'Today, 21:40',
      auto: true,
    },
  },
  {
    id: '1',
    save: {
      place: 'Third night, top of the stairs',
      picture: <StairScene />,
      played: '5 h 48 min',
      when: 'Today, 21:16',
    },
  },
  {
    id: '2',
    save: { place: 'First night, the gate', picture: <HouseScene />, played: '22 min', when: '12 December' },
  },
  { id: '3' },
]

function Screen({ children, scene }: { children: React.ReactNode; scene: React.ReactNode }) {
  return (
    <div className="dark relative isolate flex min-h-[44rem] items-center justify-center overflow-hidden bg-background px-4 py-10 text-foreground sm:px-12">
      <div className="absolute inset-0 -z-20">{scene}</div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-background/80" />
      {children}
    </div>
  )
}

/** Save into the empty slot at once, or over an older one after a question. */
export function SaveTheGame() {
  const [slots, setSlots] = useState(SAVES)
  const put = (id: string, save: SaveSlot['save']) =>
    setSlots((all) => all.map((s) => (s.id === id ? { id, save } : s)))
  return (
    <Screen scene={<StairScene />}>
      <SaveSlots
        mode="save"
        slots={slots}
        onPick={(id) =>
          put(id, {
            place: 'Third night, the hall',
            picture: <HallScene />,
            played: '6 h 14 min',
            when: 'Just now',
          })
        }
        onDelete={(id) => put(id, undefined)}
      />
    </Screen>
  )
}

/** Empty slots cannot be loaded. A save from a newer version says why it is closed. */
export function LoadAGame() {
  const [said, setSaid] = useState('')
  return (
    <Screen scene={<BoatScene />}>
      <div className="w-full max-w-2xl">
        <SaveSlots
          mode="load"
          note="You last saved 14 minutes ago. What happened since then is lost."
          slots={[
            {
              id: 'a',
              save: {
                place: 'The harbour, after the storm',
                picture: <BoatScene />,
                played: '2 h 5 min',
                when: 'Yesterday, 23:02',
              },
            },
            {
              id: 'b',
              save: {
                place: 'The lighthouse',
                played: '3 h 31 min',
                when: 'Friday',
                broken: 'Made with version 1.4. Update the game to open it.',
              },
            },
            { id: 'c' },
          ]}
          onPick={() => setSaid('Loading the harbour')}
        />
        <p role="status" className="mt-4 min-h-6">
          {said}
        </p>
      </div>
    </Screen>
  )
}
