import { TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { HoldButton } from '@/components/motion/hold-button'
import { Button } from '@/components/ui/button'

/** Hold it down. Let go too early and it says so. */
export function DeleteRecording() {
  const [round, setRound] = useState(0)
  const [gone, setGone] = useState(false)
  return (
    <div className="panel grid w-full max-w-md gap-4 p-5">
      <div>
        <h3 className="font-semibold">Interview with the lighthouse keeper</h3>
        <p className="text-muted-foreground text-sm">
          52 minutes, not backed up. Deleting it cannot be undone.
        </p>
      </div>
      <div className="flex gap-2">
        <HoldButton key={round} done="Deleted" onConfirm={() => setGone(true)}>
          <TrashIcon /> Hold to delete
        </HoldButton>
        <Button
          variant="ghost"
          onClick={() => {
            setGone(false)
            setRound(round + 1)
          }}
        >
          {gone ? 'Play again' : 'Keep it'}
        </Button>
      </div>
    </div>
  )
}
