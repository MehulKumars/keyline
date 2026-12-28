import { ArrowLeftIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { movePage, PageShared } from '@/components/motion/page-transition'
import { Button } from '@/components/ui/button'

const walks = [
  {
    id: 'reed',
    name: 'Reed path',
    length: '4.2 km',
    text: 'Boards all the way, one metre wide, with two places to pass. In October the starlings come down here half an hour before sunset. Wheelchairs can go as far as the second hide.',
    hills: 'M0 118c60-8 120-4 180-10s90-2 140-6v98H0Z',
    water: true,
    sun: [214, 62] as const,
  },
  {
    id: 'saddle',
    name: 'The saddle',
    length: '11 km',
    text: 'Up through the beeches, over the saddle and down along the stream. The last spring for drinking water is at kilometre three. Above the trees the wind is usually twice as strong as in the car park.',
    hills: 'M0 150 70 66l44 40 58-74 60 72 34-26 54 60v62H0Z',
    water: false,
    sun: [96, 40] as const,
  },
  {
    id: 'quarry',
    name: 'Old quarry',
    length: '6.8 km',
    text: 'Three terraces of slate with a lake at the bottom. The upper terrace is closed from March to June, because eagle owls nest in the wall. Good boots, the slate is slippery when it is wet.',
    hills: 'M0 60h64v34h52v34h108V94h40V60h56v140H0Z',
    water: true,
    sun: [160, 56] as const,
  },
]
type Walk = (typeof walks)[number]

function View({ walk }: { walk: Walk }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="block size-full bg-brand-soft"
    >
      <circle cx={walk.sun[0]} cy={walk.sun[1]} r="16" className="fill-brand-line" />
      <path d={walk.hills} className="fill-brand" />
      {walk.water && <path d="M0 164h320v36H0Z" className="fill-sunken" />}
      {!walk.water && <path d="M0 176c80-22 220 14 320-10v34H0Z" className="fill-sunken" />}
    </svg>
  )
}

/** Open a walk and go back. Picture and name travel, the rest changes behind them. */
export function Walks() {
  const [open, setOpen] = useState<string | null>(null)
  const [last, setLast] = useState<string | null>(null)
  const walk = walks.find((w) => w.id === open)

  if (walk)
    return (
      <article className="grid min-h-[34rem] w-full max-w-xl content-start gap-5 px-2">
        <Button
          variant="ghost"
          className="justify-self-start"
          onClick={() => movePage(() => setOpen(null), 'out')}
        >
          <ArrowLeftIcon /> All walks
        </Button>
        <PageShared name={`${walk.id}-view`} className="image-edge aspect-video overflow-clip rounded-xl">
          <View walk={walk} />
        </PageShared>
        <div className="grid gap-2">
          <PageShared as="title" name={`${walk.id}-name`}>
            <h3 tabIndex={-1} data-page-focus="" className="type-display text-3xl outline-none">
              {walk.name}
            </h3>
          </PageShared>
          <p className="text-muted-foreground tabular-nums">{walk.length}, back to the start</p>
          <p className="max-w-[60ch]">{walk.text}</p>
        </div>
      </article>
    )

  return (
    <div className="grid min-h-[34rem] w-full max-w-xl content-start gap-4 px-2">
      <h3 className="font-semibold text-lg">Walks from the station</h3>
      <ul>
        {walks.map((w) => (
          <li key={w.id} className="border-border border-t">
            <Button
              variant="ghost"
              data-page-focus={w.id === last ? '' : undefined}
              onClick={() => {
                setLast(w.id)
                movePage(() => setOpen(w.id), 'in')
              }}
              className="-mx-2 h-auto w-[calc(100%+1rem)] justify-start gap-4 whitespace-normal px-2 py-3 text-left font-normal text-base [&_svg]:size-full"
            >
              <PageShared
                name={`${w.id}-view`}
                className="image-edge size-20 shrink-0 overflow-clip rounded-md"
              >
                <View walk={w} />
              </PageShared>
              <span className="grid">
                <PageShared as="title" name={`${w.id}-name`} className="font-semibold">
                  {w.name}
                </PageShared>
                <span className="text-muted-foreground text-sm tabular-nums">{w.length}</span>
              </span>
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
