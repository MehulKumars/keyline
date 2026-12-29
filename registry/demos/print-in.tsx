import { useState } from 'react'
import { ShopFrontScene } from '@/components/illustrations/shop-front-scene'
import { PrintIn } from '@/components/motion/print-in'
import { Button } from '@/components/ui/button'

/** The dots swell from left to right until they close. */
export function ShopPicture() {
  const [sheet, setSheet] = useState(0)
  return (
    <figure className="grid w-full max-w-xl gap-3">
      <PrintIn key={sheet} className="overflow-clip rounded-xl">
        <div className="bg-brand-soft p-6">
          <ShopFrontScene />
        </div>
      </PrintIn>
      <figcaption className="flex items-center justify-between gap-4 text-muted-foreground text-sm">
        The corner shop, drawn before the sign was painted over
        <Button size="sm" variant="outline" onClick={() => setSheet(sheet + 1)}>
          Print again
        </Button>
      </figcaption>
    </figure>
  )
}

/** Coarser dots for something flat and large. */
export function Poster() {
  const [sheet, setSheet] = useState(0)
  return (
    <div className="grid w-full max-w-sm justify-items-start gap-3">
      <PrintIn key={sheet} dot={18} duration={1700} className="w-full overflow-clip rounded-xl">
        <div className="grid aspect-3/4 content-between bg-brand p-6 text-brand-foreground">
          <p className="type-display text-6xl leading-none">Harbour swim</p>
          <p className="font-medium">
            Sunday 17 August
            <br />
            First group at 7, from the old crane
          </p>
        </div>
      </PrintIn>
      <Button size="sm" variant="outline" onClick={() => setSheet(sheet + 1)}>
        Print again
      </Button>
    </div>
  )
}
