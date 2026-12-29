import { useState } from 'react'
import { Stamp } from '@/components/motion/stamp'
import { Button } from '@/components/ui/button'

/** The decision of a person, set on the thing it is about. */
export function LeaveRequest() {
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(null)
  return (
    <div className="panel relative mt-6 grid w-full max-w-md gap-4 p-5">
      <div>
        <h3 className="font-semibold">Leave for Ruben Alves</h3>
        <p className="text-muted-foreground text-sm">
          14 to 25 July, ten working days. Four are left after that.
        </p>
      </div>
      <p className="max-w-[44ch] text-sm">
        Marta takes over the early shift in the second week. The delivery on the 17th is moved to the 28th.
      </p>
      {answer && (
        <Stamp
          key={answer}
          tone={answer === 'yes' ? 'success' : 'destructive'}
          turn={answer === 'yes' ? -9 : 6}
          note="H. Lindqvist, 2 June"
          className="absolute -top-5 right-4"
        >
          {answer === 'yes' ? 'Approved' : 'Not possible'}
        </Stamp>
      )}
      <div className="flex gap-2">
        <Button onClick={() => setAnswer('yes')}>Approve</Button>
        <Button variant="outline" onClick={() => setAnswer('no')}>
          Turn down
        </Button>
        {answer && (
          <Button variant="ghost" onClick={() => setAnswer(null)}>
            Take it back
          </Button>
        )}
      </div>
    </div>
  )
}
