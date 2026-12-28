'use client'

import { useEffect, useState } from 'react'
import { Field, FieldLabel } from '@/components/ui/field'
import { type SaveState, SaveStatus } from '@/components/ui/save-status'
import { Textarea } from '@/components/ui/textarea'

export function WhileTyping() {
  const [text, setText] = useState('Bring the long ladder. The side gate is open, and the dog is friendly.')
  const [state, setState] = useState<SaveState>('saved')
  useEffect(() => {
    if (state !== 'saving') return
    const timer = setTimeout(() => setState('saved'), 1400)
    return () => clearTimeout(timer)
  }, [state])
  return (
    <div className="grid w-full max-w-md gap-2">
      <Field>
        <FieldLabel>Note for the roofer</FieldLabel>
        <Textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            setState('saving')
          }}
        />
      </Field>
      <SaveStatus state={state} />
    </div>
  )
}

export function WhenItGoesWrong() {
  const [conflict, setConflict] = useState(true)
  const [failed, setFailed] = useState(true)
  return (
    <div className="grid w-full max-w-md gap-4">
      <SaveStatus state="offline" />
      <SaveStatus
        state={conflict ? 'conflict' : 'saved'}
        action={conflict ? { label: 'Compare', onClick: () => setConflict(false) } : undefined}
      >
        {conflict ? 'Kofi changed this page at 14:02' : 'Saved with both changes'}
      </SaveStatus>
      <SaveStatus
        state={failed ? 'error' : 'saved'}
        action={failed ? { label: 'Try again', onClick: () => setFailed(false) } : undefined}
      >
        {failed ? 'Not saved. The page is longer than 100,000 characters' : 'Saved'}
      </SaveStatus>
    </div>
  )
}
