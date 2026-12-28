import { useState } from 'react'
import { LevelSelect } from '@/components/blocks/level-select'
import { BoatScene, HallScene, HouseScene, StairScene } from '@/components/pages/game-scenes'

/** Streets of a parcel puzzle on a phone. Tap one to see it, tap Play to begin. */
export function StreetsOnAPhone() {
  const [said, setSaid] = useState('')
  return (
    <div data-theme="enamel" className="light bg-background px-5 py-8 font-sans text-foreground">
      <h2 className="type-display mx-auto mb-2 max-w-sm text-3xl">Parcel round</h2>
      <p role="status" className="mx-auto min-h-6 max-w-sm text-muted-foreground">
        {said || '7 of 21 stars'}
      </p>
      <LevelSelect
        label="Streets"
        onPlay={(id) => setSaid(`Opening ${id}`)}
        levels={[
          { id: 'Baker’s Row', name: 'Baker’s Row', done: true, stars: 3, best: '9 moves' },
          { id: 'Canal Street', name: 'Canal Street', done: true, stars: 2, best: '14 moves' },
          { id: 'The Steps', name: 'The Steps', done: true, stars: 2, best: '21 moves' },
          { id: 'Market Square', name: 'Market Square', line: 'New: carts that only go one way' },
          { id: 'Tram Yard', name: 'Tram Yard', needs: 'Finish Market Square' },
          { id: 'Harbour Gate', name: 'Harbour Gate', needs: 'Finish Tram Yard' },
          { id: 'The Lighthouse', name: 'The Lighthouse', needs: 'Collect 15 stars. You have 7' },
        ]}
      />
    </div>
  )
}

/** A few long levels with pictures and times. The reason for a lock stands in its row. */
export function Nights() {
  const [said, setSaid] = useState('')
  return (
    <div className="dark relative isolate flex min-h-[44rem] items-center justify-center overflow-hidden bg-background px-4 py-10 text-foreground">
      <div className="absolute inset-0 -z-20">
        <StairScene />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-background/80" />
      <div className="w-full max-w-2xl">
        <h2 className="type-display mb-6 text-4xl">Nights</h2>
        <LevelSelect
          layout="list"
          label="Nights"
          onPlay={setSaid}
          levels={[
            {
              id: 'The first night begins at the gate',
              name: 'First night',
              line: 'The gate and the hall',
              done: true,
              best: '22:40',
              picture: <HouseScene />,
            },
            {
              id: 'The second night begins on the water',
              name: 'Second night',
              line: 'Over the lake, without a light',
              done: true,
              best: '41:05',
              picture: <BoatScene />,
            },
            {
              id: 'The third night begins in the hall',
              name: 'Third night',
              line: 'The second floor',
              picture: <HallScene />,
            },
            { id: '4', name: 'Fourth night', needs: 'Get Ines out on the third night' },
            { id: '5', name: 'The night before', needs: 'Find all eleven rooms. You have nine' },
          ]}
        />
        <p role="status" className="mt-4 min-h-6">
          {said}
        </p>
      </div>
    </div>
  )
}
