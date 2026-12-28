import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Reasoning } from '@/components/ui/reasoning'

const thought = `The question is whether room B is free for a five-piece band on Thursday. Room B fits four with a kit, so size decides before the calendar does.

Room C is bigger and has a gap from 19:00 to 21:30. The drum kit there is out for repair until Friday, so they would have to bring their own.

Best to offer room C, say plainly that there is no kit, and name Friday as the other choice.`

export function BeforeAnAnswer() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <Reasoning seconds={12} defaultOpen>
        {thought}
      </Reasoning>
      <p className="text-base">
        Room C is free on Thursday from 19:00 to 21:30 and fits five. Its drum kit is being repaired, so bring
        your own, or take Friday at the same time.
      </p>
    </div>
  )
}

/** Counts while it thinks, then folds into the time it took. */
export function WhileThinking() {
  const [thinking, setThinking] = useState(true)
  useEffect(() => {
    if (!thinking) return
    const id = setTimeout(() => setThinking(false), 6000)
    return () => clearTimeout(id)
  }, [thinking])
  return (
    <div className="grid w-full max-w-xl justify-items-start gap-4">
      <Reasoning thinking={thinking}>{thought}</Reasoning>
      <Button size="sm" variant="outline" disabled={thinking} onClick={() => setThinking(true)}>
        Think again
      </Button>
    </div>
  )
}
