import { useState } from 'react'
import { AsyncButton } from '@/components/motion/async-button'

const wait = (ms: number) => new Promise((ready) => setTimeout(ready, ms))

/** Press both. One works, the other one fails the first time. */
export function PublishRota() {
  const [error, setError] = useState('')
  const [tries, setTries] = useState(0)
  return (
    <div className="panel grid w-full max-w-md gap-4 p-5">
      <div>
        <h3 className="font-semibold">Rota for week 14</h3>
        <p className="text-muted-foreground text-sm">
          Nine people see it on their phones once it is published.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <AsyncButton onClick={() => wait(1400)} working="Publishing" done="Published">
          Publish the rota
        </AsyncButton>
        <AsyncButton
          variant="outline"
          onClick={async () => {
            setError('')
            await wait(900)
            setTries(tries + 1)
            if (tries % 2 === 0) throw new Error('offline')
          }}
          onFail={() => setError('The printer in the kitchen does not answer. Is it switched on?')}
          working="Printing"
          done="Printed"
        >
          Print it
        </AsyncButton>
      </div>
      {error && <p className="text-destructive-text text-sm">{error}</p>}
    </div>
  )
}
