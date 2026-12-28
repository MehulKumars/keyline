import { useState } from 'react'
import { Reveal, RevealText } from '@/components/motion/reveal'
import { Button } from '@/components/ui/button'

/** The headline first, then everything else together. After one second nothing moves any more. */
export function Hero() {
  const [run, setRun] = useState(0)
  return (
    <div className="grid justify-items-start gap-8">
      <div key={run} className="grid justify-items-start gap-6">
        <RevealText as="h1" className="type-display max-w-[16ch] text-6xl">
          Know when the last boat leaves
        </RevealText>
        <Reveal delay={320} className="grid justify-items-start gap-6">
          <p className="max-w-[46ch] text-lg text-muted-foreground">
            Live times for 64 island ferries, with the ones that are cancelled today at the top. Works without
            a signal.
          </p>
          <Button size="lg">Find my crossing</Button>
        </Reveal>
      </div>
      <Button variant="link" onClick={() => setRun(run + 1)}>
        Play again
      </Button>
    </div>
  )
}
