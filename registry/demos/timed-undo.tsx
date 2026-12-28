import { useState } from 'react'
import { TimedUndo } from '@/components/motion/timed-undo'
import { Button } from '@/components/ui/button'

/** A newsletter cannot be called back once it is out, so the wait comes before and not after. */
export function SendIssue() {
  const [sent, setSent] = useState(false)
  return (
    <div className="panel grid w-full max-w-md gap-4 p-5">
      <div className="grid gap-1">
        <h3 className="font-semibold text-lg">Low tide, issue 48</h3>
        <p className="text-muted-foreground text-sm">
          {sent
            ? 'Sent to 214 readers. Replies go to your inbox.'
            : 'Goes to 214 readers as plain mail. Two of the links have not been opened since you added them.'}
        </p>
      </div>
      <TimedUndo label="Sending to 214 readers" nowLabel="Send now" onRun={() => setSent(true)}>
        {(start) =>
          sent ? (
            <Button variant="outline" onClick={() => setSent(false)}>
              Write issue 49
            </Button>
          ) : (
            <Button onClick={start}>Send issue 48</Button>
          )
        }
      </TimedUndo>
    </div>
  )
}

const first = [
  { id: 'k2', name: 'Kiln 2, bisque firing', when: 'Tonight, 22:00 to 09:00' },
  { id: 'k1', name: 'Kiln 1, glaze firing', when: 'Thursday, 18:00 to 07:00' },
]

/** In a row of a list. Everyone who booked a shelf gets a message, so a slip is worth five seconds. */
export function CancelFiring() {
  const [firings, setFirings] = useState(first)
  return (
    <div className="grid w-full max-w-md gap-3">
      <h3 className="font-semibold">Booked firings</h3>
      {firings.length === 0 && (
        <p className="text-muted-foreground text-sm">
          Nothing booked.{' '}
          <Button variant="link" onClick={() => setFirings(first)}>
            Bring both back
          </Button>
        </p>
      )}
      <ul className="grid gap-4">
        {firings.map((f) => (
          <li key={f.id} className="grid gap-2 border-border border-t pt-4">
            <div>
              <p className="font-medium text-sm">{f.name}</p>
              <p className="text-muted-foreground text-sm">{f.when}</p>
            </div>
            <TimedUndo
              label="Cancelling and telling 6 people"
              stopLabel="Keep it"
              delay={5000}
              onRun={() => setFirings((all) => all.filter((x) => x.id !== f.id))}
            >
              {(start) => (
                <Button variant="outline" size="sm" onClick={start}>
                  Cancel firing
                </Button>
              )}
            </TimedUndo>
          </li>
        ))}
      </ul>
    </div>
  )
}
