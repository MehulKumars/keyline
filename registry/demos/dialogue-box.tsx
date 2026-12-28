import { useState } from 'react'
import { DialogueBox } from '@/components/blocks/dialogue-box'
import { BoatScene } from '@/components/pages/game-scenes'
import { Button } from '@/components/ui/button'

/** Click, Space, Enter or A finishes the line and goes on. The second line waits for an answer. */
export function AtTheHarbour() {
  const [over, setOver] = useState(false)
  return (
    <div className="dark relative isolate flex min-h-[34rem] items-end justify-center overflow-hidden bg-background p-4 text-foreground sm:p-10">
      <div className="absolute inset-0 -z-10">
        <BoatScene />
      </div>
      {over ? (
        <Button variant="secondary" onClick={() => setOver(false)}>
          Talk to him again
        </Button>
      ) : (
        <DialogueBox
          onEnd={() => setOver(true)}
          lines={[
            {
              id: 'one',
              who: 'Harbour master',
              text: 'You are late. The wind turned an hour ago, and it is not done turning.',
            },
            {
              id: 'two',
              who: 'Harbour master',
              text: 'Where did you leave the nets?',
              choices: [
                { label: 'I cut them. It was them or the boat.', to: 'cut' },
                { label: 'What nets?', to: 'what' },
              ],
            },
            { id: 'cut', who: 'Harbour master', text: 'Good. Nets can be bought.', to: 'last' },
            {
              id: 'what',
              who: 'Harbour master',
              text: 'I see. Then I did not ask, and you were never out.',
              to: 'last',
            },
            {
              id: 'last',
              text: 'He writes something in the book, and turns it so that you can read it.',
              to: 'end',
            },
          ]}
        />
      )}
    </div>
  )
}
