import { useState } from 'react'
import { DrawIn } from '@/components/motion/draw-in'
import { Button } from '@/components/ui/button'

/** The line runs the way the water runs, so the drawing explains itself while it appears. */
export function RainwaterPlan() {
  return (
    <figure className="grid w-full max-w-xl gap-4">
      <DrawIn duration={2600}>
        <svg
          viewBox="0 0 520 280"
          className="block w-full"
          role="img"
          aria-label="Rain runs from the roof through a filter into a tank under the lawn. A pump takes it from there to the toilet and the garden tap."
        >
          <g
            className="fill-none stroke-foreground"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 180H512" className="stroke-input" />
            <path d="M40 180V92L118 36l78 56v88" />
            <path d="M24 103l94-67 94 67" strokeWidth="4" />
          </g>
          <g className="fill-none stroke-brand" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M212 103v101h54" />
          </g>
          <rect
            x="266"
            y="192"
            width="24"
            height="24"
            rx="4"
            className="fill-background stroke-foreground"
            strokeWidth="2"
          />
          <text x="278" y="238" textAnchor="middle" className="fill-muted-foreground text-xl sm:text-xs">
            Filter
          </text>
          <path d="M290 204h54" className="fill-none stroke-brand" strokeWidth="3" strokeLinecap="round" />
          <rect
            x="344"
            y="194"
            width="136"
            height="70"
            rx="14"
            className="fill-background stroke-foreground"
            strokeWidth="2"
          />
          <path d="M346 222h132v28a14 14 0 0 1-14 14H360a14 14 0 0 1-14-14Z" className="fill-brand-soft" />
          <text
            x="412"
            y="248"
            textAnchor="middle"
            className="fill-foreground font-medium text-xl sm:text-xs"
          >
            4,000 l tank
          </text>
          <g className="fill-none stroke-brand" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M412 194v-68h-52" />
            <path d="M360 126H160v26" />
            <path d="M412 126h48v28" />
          </g>
          <text x="160" y="170" textAnchor="middle" className="fill-muted-foreground text-xl sm:text-xs">
            Toilet
          </text>
          <text x="468" y="173" textAnchor="middle" className="fill-muted-foreground text-xl sm:text-xs">
            Garden tap
          </text>
          <text x="318" y="116" textAnchor="middle" className="fill-muted-foreground text-xl sm:text-xs">
            Pump, 0.8 kW
          </text>
        </svg>
      </DrawIn>
      <figcaption className="max-w-[65ch] text-muted-foreground text-sm">
        A roof of 110 m² fills the tank in about four days of steady rain.
      </figcaption>
    </figure>
  )
}

/** A signature that is written when somebody signs, once. */
export function SignDelivery() {
  const [signed, setSigned] = useState(false)
  return (
    <div className="panel grid w-full max-w-sm gap-4 p-5">
      <div>
        <h3 className="font-semibold">Delivery note 5512</h3>
        <p className="text-muted-foreground text-sm">Oak table, two boxes, nothing damaged.</p>
      </div>
      <div className="relative h-24 border-input border-b">
        {signed ? (
          <DrawIn duration={1300} className="h-full">
            <svg
              viewBox="0 0 300 96"
              className="h-full w-full"
              role="img"
              aria-label="Signature of Ines Varga"
            >
              <g
                className="fill-none stroke-foreground"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M44 22c-4 18-12 40-20 52M20 26c16-6 34-8 48-6M10 76c12 2 28 0 38-4" />
                <path d="M56 70c4-10 8-18 11-22 0 8-3 16-4 22 6-12 13-21 18-21 5 1-2 15 0 20 4 4 12-5 16-11 4-6 8-10 11-8 3 4-9 11-12 9-1 7 3 11 8 10 8-1 14-10 18-17 1 8 5 12 2 16-3 3-8 3-10 1" />
                <path d="M156 24c4 18 8 34 12 48 10-18 20-36 32-52M206 54c-8-4-17 5-15 13 3 6 13-3 16-13-2 8-2 14 3 14 6-1 9-11 13-18 1 3 1 6 3 6 4 0 8-3 11-1M252 53c-8-4-16 4-14 11 3 6 12-3 15-11 0 14-4 30-14 34-8 1-4-12 8-18 12-5 18-9 24-15M284 55c-8-4-15 5-13 12 3 5 11-4 14-12-1 8 0 13 7 11" />
              </g>
            </svg>
          </DrawIn>
        ) : (
          <p className="absolute bottom-2 text-muted-foreground text-sm">Ines Varga signs here</p>
        )}
      </div>
      <Button variant={signed ? 'outline' : 'primary'} onClick={() => setSigned(!signed)}>
        {signed ? 'Take signature back' : 'Sign for the delivery'}
      </Button>
    </div>
  )
}
