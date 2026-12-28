import { StarIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { ResultScreen } from '@/components/blocks/result-screen'
import { HallScene, HouseScene } from '@/components/pages/game-scenes'

function Night({ scene, children }: { scene: ReactNode; children: ReactNode }) {
  return (
    <div className="dark relative isolate flex min-h-[44rem] items-center overflow-hidden bg-background px-6 py-12 text-foreground sm:px-16">
      <div className="absolute inset-0 -z-20">{scene}</div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-background/80" />
      {children}
    </div>
  )
}

/** A loss says what did it and what to try, and the retry comes first. */
export function TheLampWentDark() {
  const [said, setSaid] = useState('')
  return (
    <Night scene={<HallScene />}>
      <div className="w-full">
        <ResultScreen
          outcome="lost"
          title="The lamp went dark"
          line="You ran with the flame up. Running burns three times the oil, so turn it down first."
          facts={[
            { label: 'You got as far as', value: 'The nursery door' },
            { label: 'Time in the house', value: '11:42' },
            { label: 'Saved at', value: 'Top of the stairs, 02:10' },
          ]}
          actions={[
            { label: 'Try again from the stairs', onSelect: () => setSaid('Back to the top of the stairs') },
            { label: 'Load another save', onSelect: () => setSaid('Saved games') },
            { label: 'Main menu', onSelect: () => setSaid('Main menu') },
          ]}
        />
        <p role="status" className="mt-4 min-h-6">
          {said}
        </p>
      </div>
    </Night>
  )
}

/** A win, with one number to compare and a text that is shown before it is shared. */
export function TheNightIsOver() {
  return (
    <Night scene={<HouseScene />}>
      <ResultScreen
        outcome="won"
        title="Morning. Ines is out"
        line="The third night is open to play again, and the cellar is not locked any more."
        score={{ label: 'Time in the house', value: '38:06', compared: '2:14 faster than your best' }}
        facts={[
          { label: 'Oil left', value: '4 minutes' },
          { label: 'Rooms found', value: '9 of 11' },
        ]}
        actions={[
          { label: 'Go on to the fourth night', onSelect: () => {} },
          { label: 'Main menu', onSelect: () => {} },
        ]}
        share={{ text: 'I got Ines out of the house in 38:06, with four minutes of oil left.' }}
      />
    </Night>
  )
}

/** The bright kind, for a puzzle on a phone. Stars go in as children. */
export function PuzzleSolved() {
  return (
    <div
      data-theme="enamel"
      className="light flex justify-center bg-background px-6 py-12 font-sans text-foreground"
    >
      <ResultScreen
        className="max-w-sm"
        outcome="won"
        title="Every parcel is home"
        score={{ label: 'Moves', value: 14, compared: 'One more than the shortest way' }}
        actions={[
          { label: 'Next street', onSelect: () => {} },
          { label: 'Try for 13', onSelect: () => {} },
        ]}
      >
        <p role="img" aria-label="Two of three stars" className="flex gap-1.5 [&_svg]:size-12">
          <StarIcon weight="fill" className="text-brand" />
          <StarIcon weight="fill" className="text-brand" />
          <StarIcon weight="bold" className="text-border-strong" />
        </p>
      </ResultScreen>
    </div>
  )
}
