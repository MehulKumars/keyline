import { useState } from 'react'
import { GameMenu } from '@/components/blocks/game-menu'
import { HouseScene, StairScene } from '@/components/pages/game-scenes'

/** Arrow keys, W and S, a mouse or a gamepad. */
export function MainMenu() {
  const [said, setSaid] = useState('')
  return (
    <div className="dark relative isolate flex min-h-[44rem] items-center overflow-hidden bg-background px-8 py-12 text-foreground sm:px-16">
      <div className="absolute inset-0 -z-20">
        <HouseScene />
      </div>
      <div
        aria-hidden
        className="absolute inset-y-0 left-0 -z-10 w-full bg-linear-to-r from-background via-background/70 to-transparent sm:w-3/5"
      />
      <div>
        <GameMenu
          title="Lamp Oil"
          label="Main menu"
          items={[
            {
              label: 'Go on',
              hint: 'Third night, the hall. Oil for 18 minutes.',
              onSelect: () => setSaid('Loading the third night'),
            },
            {
              label: 'New game',
              hint: 'Your saves stay where they are.',
              onSelect: () => setSaid('A new list, eleven rooms'),
            },
            { label: 'Nights', hint: 'Play one you have finished.', disabled: true, onSelect: () => {} },
            {
              label: 'Settings',
              hint: 'Sound, light, controls, flicker.',
              onSelect: () => setSaid('Settings'),
            },
            { label: 'Leave', hint: 'Everything is saved.', onSelect: () => setSaid('Mind the step') },
          ]}
        />
        <p role="status" className="mt-4 min-h-6">
          {said}
        </p>
      </div>
    </div>
  )
}

/** Left and right change a value. Escape or B closes it. */
export function PauseMenu() {
  const [sound, setSound] = useState(7)
  const [light, setLight] = useState(5)
  const [flicker, setFlicker] = useState('On')
  const [open, setOpen] = useState(true)
  return (
    <div className="dark relative isolate flex min-h-[40rem] items-center justify-center overflow-hidden bg-background px-8 py-12 text-foreground">
      <div className="absolute inset-0 -z-20">
        <StairScene />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-background/80" />
      <GameMenu
        title={open ? 'Paused' : 'Playing'}
        label="Pause menu"
        onClose={() => setOpen(!open)}
        items={[
          { label: open ? 'Go on' : 'Pause', onSelect: () => setOpen(!open) },
          {
            label: 'Sound',
            kind: 'range',
            value: sound,
            onChange: setSound,
            hint: 'Steps and doors are part of the game. Headphones help.',
          },
          {
            label: 'Brightness',
            kind: 'range',
            value: light,
            onChange: setLight,
            hint: 'The door on the left should be hard to see.',
          },
          {
            label: 'Flicker',
            kind: 'choice',
            value: flicker,
            options: ['On', 'Less', 'Off'],
            onChange: setFlicker,
            hint: 'Off keeps the lamp steady.',
          },
          { label: 'Back to the main menu', onSelect: () => setOpen(true), hint: 'Saved two minutes ago.' },
        ]}
      />
    </div>
  )
}
