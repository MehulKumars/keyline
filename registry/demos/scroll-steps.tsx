import { ScrollSteps } from '@/components/motion/scroll-steps'
import { cn } from '@/lib/cn'

const steps = [
  {
    title: 'Close the upper gate',
    text: 'The boat is in the chamber and the water is still as high as the canal behind it. Both gates are shut now, and nothing moves yet.',
  },
  {
    title: 'Open the lower paddles',
    text: 'Two small doors under water let the chamber run into the lower canal. Keep the ropes loose, because the boat goes down with the water.',
  },
  {
    title: 'Wait until both sides are level',
    text: 'It takes about seven minutes to drop 2.4 metres. While there is any difference, the water holds the gate shut better than ten people could.',
  },
  {
    title: 'Leave by the lower gate',
    text: 'With no difference left the gate can be wound up by hand. Let it down again behind you, so that the lock is ready to be filled for the next boat.',
  },
]

const slow = 'transition-transform duration-1000 ease-in-out motion-reduce:transition-none'

/** How a canal lock takes a boat down. Every step changes one thing in the drawing. */
export function CanalLock() {
  return (
    <ScrollSteps
      className="mx-auto w-full max-w-5xl px-4"
      steps={steps}
      drawing={(step) => {
        const low = step >= 2
        const between = step === 1
        const drop = low ? 'translate-y-[72px]' : between ? 'translate-y-[26px]' : 'translate-y-0'
        return (
          <svg
            viewBox="0 0 440 250"
            className="mx-auto block max-h-[34vh] w-full md:max-h-none"
            role="img"
            aria-label={`Lock seen from the side. ${steps[step]?.title}.`}
          >
            <defs>
              <clipPath id="lock-chamber">
                <rect x="126" y="0" width="194" height="214" />
              </clipPath>
            </defs>
            <rect x="0" y="92" width="120" height="50" className="fill-brand-soft" />
            <path d="M0 92h120" className="stroke-brand" strokeWidth="2" />
            <rect x="320" y="164" width="120" height="50" className="fill-brand-soft" />
            <path d="M320 164h120" className="stroke-brand" strokeWidth="2" />
            <g clipPath="url(#lock-chamber)">
              <g className={cn(slow, drop)}>
                <rect x="126" y="92" width="194" height="140" className="fill-brand-soft" />
                <path d="M126 92h194" className="stroke-brand" strokeWidth="2" />
              </g>
            </g>
            <g className={cn(slow, step === 3 && 'translate-x-[150px]')}>
              <g className={cn(slow, drop)}>
                <path d="M160 82h112l-12 22h-88Z" className="fill-foreground" />
                <path d="M186 82V62h44v20" className="fill-card stroke-foreground" strokeWidth="2.5" />
                <path d="M196 68h8v7h-8zM212 68h8v7h-8z" className="fill-foreground" />
              </g>
            </g>
            <path
              d="M0 142h120v72h320v36H0Z"
              className="fill-sunken stroke-foreground"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <rect x="117" y="58" width="8" height="156" rx="2" className="fill-foreground" />
            <g className={cn(slow, step === 3 && '-translate-y-[112px]')}>
              <rect x="314" y="58" width="8" height="156" rx="2" className="fill-foreground" />
            </g>
            <g
              className={cn(
                'transition-opacity duration-panel motion-reduce:transition-none',
                between || step === 2 ? 'opacity-100' : 'opacity-0',
              )}
            >
              <path
                d="M296 202h44m-9-7 9 7-9 7"
                className="fill-none stroke-brand"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </svg>
        )
      }}
    />
  )
}
