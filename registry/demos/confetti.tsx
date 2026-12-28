import { useState } from 'react'
import { Confetti } from '@/components/motion/confetti'
import { Button } from '@/components/ui/button'

/** The first site somebody ever publishes. The second one gets a plain message. */
export function FirstPublish() {
  const [live, setLive] = useState(false)
  return (
    <div className="grid min-h-72 max-w-md content-end justify-items-start gap-4">
      <div>
        <h3 className="font-semibold text-lg">{live ? 'Your site is live' : 'Ready when you are'}</h3>
        <p className="text-muted-foreground text-sm">
          {live ? 'Anyone with the address can see it now.' : 'You can change everything later.'}
        </p>
      </div>
      <Confetti fire={live}>
        <Button onClick={() => setLive(!live)}>{live ? 'Take it offline' : 'Publish site'}</Button>
      </Confetti>
    </div>
  )
}
