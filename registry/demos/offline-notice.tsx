import { useState } from 'react'
import { OfflineNotice } from '@/components/blocks/offline-notice'
import { Button } from '@/components/ui/button'

/** Listens to the browser by itself. The button here pretends. */
export function LostAndBack() {
  const [off, setOff] = useState(true)
  return (
    <div className="grid min-h-64 place-items-start p-6">
      <Button variant="secondary" onClick={() => setOff(!off)}>
        {off ? 'Bring the connection back' : 'Lose the connection'}
      </Button>
      <OfflineNotice
        offline={off}
        text="No connection. Your changes are kept here and sent when it is back."
        backText="Connected again. Everything is sent."
      />
    </div>
  )
}
