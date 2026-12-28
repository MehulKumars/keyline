import {
  ExpandCard,
  ExpandCardContent,
  ExpandCardDetail,
  ExpandCardPicture,
  ExpandCardShared,
  ExpandCardTitle,
  ExpandCardTrigger,
} from '@/components/motion/expand-card'
import { Button } from '@/components/ui/button'

const walks = [
  {
    name: 'Round the reservoir',
    facts: '7.4 km, mostly flat',
    path: 'M22 74C28 40 62 26 92 34s52 6 60 26-22 34-54 32-80 10-76-18Z',
    about:
      'A gravel path all the way. Go anticlockwise in the morning and you have the sun behind you. The far side is closed from March to May while the grebes are nesting.',
    start: 'Car park at the dam, 60 spaces, free',
  },
  {
    name: 'Two peaks and a tavern',
    facts: '14 km, 780 m up',
    path: 'M12 100 44 58l20 14L98 22l22 40 18-10 40 50',
    about:
      'Steep for the first hour, then you stay high. The tavern between the peaks opens at eleven and takes cash only. Turn back at the saddle if there is fog.',
    start: 'Bus 41 to the chapel, every hour',
  },
]

function Chart({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 190 120" aria-hidden="true" className="bg-brand-soft">
      <g fill="none" className="stroke-brand-line">
        <path d="M-5 30C40 5 80 20 110 8s60-6 90-20M-5 48c50-26 88-10 118-22s56-8 82-20M-5 88c30-20 60-6 96-22s70 4 104-20M-5 112c44-24 80-4 112-18s60 0 88-16" />
      </g>
      <path
        d={path}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-brand"
      />
    </svg>
  )
}

export function Walks() {
  return (
    <div className="grid w-full max-w-md gap-3">
      {walks.map((walk) => (
        <ExpandCard key={walk.name}>
          <ExpandCardTrigger className="flex items-center gap-4 p-3">
            <ExpandCardPicture ratio={19 / 12} radius={6} className="h-16 w-24">
              <Chart path={walk.path} />
            </ExpandCardPicture>
            <ExpandCardShared name="title">
              <span className="block font-semibold">{walk.name}</span>
              <span className="block text-muted-foreground text-sm">{walk.facts}</span>
            </ExpandCardShared>
          </ExpandCardTrigger>
          <ExpandCardContent>
            <ExpandCardPicture ratio={19 / 12} className="h-56 w-full">
              <Chart path={walk.path} />
            </ExpandCardPicture>
            <div className="grid gap-4 p-6">
              <ExpandCardShared name="title">
                <ExpandCardTitle className="font-semibold text-lg">{walk.name}</ExpandCardTitle>
                <p className="text-muted-foreground text-sm">{walk.facts}</p>
              </ExpandCardShared>
              <ExpandCardDetail className="grid justify-items-start gap-4 text-sm">
                <p>{walk.about}</p>
                <p className="text-muted-foreground">{walk.start}</p>
                <Button>Save for offline</Button>
              </ExpandCardDetail>
            </div>
          </ExpandCardContent>
        </ExpandCard>
      ))}
    </div>
  )
}
