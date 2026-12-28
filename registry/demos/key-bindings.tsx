import { useState } from 'react'
import { type BindingAction, type Bindings, KeyBindings } from '@/components/blocks/key-bindings'

const ACTIONS: BindingAction[] = [
  { id: 'forward', label: 'Walk forward', group: 'Moving' },
  { id: 'back', label: 'Walk back', group: 'Moving' },
  { id: 'kneel', label: 'Kneel', group: 'Moving' },
  { id: 'run', label: 'Run', group: 'Moving' },
  { id: 'open', label: 'Open, pick up', group: 'Hands' },
  { id: 'lamp', label: 'Lamp up or down', group: 'Hands' },
  { id: 'match', label: 'Strike a match', group: 'Hands' },
]
const DEFAULTS: Bindings = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  kneel: ['ControlLeft', 'KeyC'],
  run: ['ShiftLeft'],
  open: ['KeyE', 'Mouse0'],
  lamp: ['KeyF'],
  match: ['KeyR'],
}

/** Press a key button, then E, to see what happens when it is taken. */
export function ChangeAKey() {
  const [value, setValue] = useState(DEFAULTS)
  return (
    <div className="dark flex justify-center bg-background px-4 py-10 text-foreground sm:px-10">
      <div className="w-full max-w-2xl">
        <h2 className="type-display mb-8 text-4xl">Keys</h2>
        <KeyBindings actions={ACTIONS} value={value} onChange={setValue} defaults={DEFAULTS} />
      </div>
    </div>
  )
}

/** One action lost its key. The list and the line below both say so. */
export function OneWithoutAKey() {
  const [value, setValue] = useState<Bindings>({ couple: ['Space'], horn: [], brake: ['KeyB'] })
  return (
    <div className="flex justify-center px-4 py-10">
      <KeyBindings
        actions={[
          { id: 'couple', label: 'Couple or uncouple the wagon' },
          { id: 'horn', label: 'Sound the horn' },
          { id: 'brake', label: 'Brake' },
        ]}
        value={value}
        onChange={setValue}
        defaults={{ couple: ['Space'], horn: ['KeyH'], brake: ['KeyB'] }}
      />
    </div>
  )
}
