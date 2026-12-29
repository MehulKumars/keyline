import { useEffect, useState } from 'react'
import { ElasticType } from '@/components/motion/elastic-type'
import { FlapText } from '@/components/motion/flap-text'
import { InRegister } from '@/components/motion/in-register'
import { PrintIn } from '@/components/motion/print-in'
import { ScrollInk } from '@/components/motion/scroll-ink'
import { PublishRota } from '@/demos/async-button'
import { MovedDate } from '@/demos/correction'
import { DrawingTools } from '@/demos/dock'
import { RainwaterPlan } from '@/demos/draw-in'
import { OneOrder } from '@/demos/flow-lines'
import { FestivalProgramme } from '@/demos/fold-out'
import { DeleteRecording } from '@/demos/hold-button'
import { SetList } from '@/demos/reorder-list'
import { PayRent } from '@/demos/slide-confirm'
import { FlatViewing } from '@/demos/stack-cards'
import { LeaveRequest } from '@/demos/stamp'
import { OutOfTheOven } from '@/demos/ticker'
import { SendIssue } from '@/demos/timed-undo'
import { cn } from '@/lib/cn'
import { useLook } from '../lib/theme'
import { ChapterSection } from './chapter'
import { Every } from './every'
import { Sheet, Tile } from './tile'

const TRAINS = [
  ['08:12', 'Bergen', 'On time'],
  ['08:31', 'Voss', 'Track 4'],
  ['08:47', 'Myrdal', 'Late 10'],
]

/** Changes when it is asked to, and once by itself shortly after it appears. */
function Board() {
  const [at, setAt] = useState(0)
  useEffect(() => {
    const timer = setTimeout(() => setAt(1), 900)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div className="grid gap-2 text-2xl sm:text-3xl">
      {(TRAINS[at] as string[]).map((word, i) => (
        <FlapText key={i} length={7}>
          {word}
        </FlapText>
      ))}
    </div>
  )
}

/** The poster is drawn here, so it always has the colours of the theme. */
function Poster() {
  return (
    <PrintIn dot={16} duration={1500} className="w-full max-w-72 overflow-clip rounded-lg">
      <div className="grid aspect-3/4 content-between bg-brand p-5 text-brand-foreground">
        <p className="type-display text-5xl leading-none">Night market</p>
        <p className="font-medium text-sm">
          Every first Friday
          <br />
          from 18:00, under the bridge
        </p>
      </div>
    </PrintIn>
  )
}

export default function Motion() {
  const { theme } = useLook()
  return (
    // The one dark room of the page, where a printer would check the proofs.
    <div data-theme={theme} className="dark bg-background text-foreground">
      <ChapterSection id="motion" className="pt-20">
        <Sheet>
          <Tile name="in-register" replay className="md:col-span-6 xl:col-span-7">
            <InRegister
              duration={1200}
              className="type-display py-10 text-center text-6xl leading-none sm:text-8xl"
            >
              Two colours, then black
            </InRegister>
          </Tile>
          <Tile name="flap-text" replay className="md:col-span-6 xl:col-span-5">
            <Board />
          </Tile>
          <Tile name="print-in" replay className="md:col-span-6 xl:col-span-4">
            <Poster />
          </Tile>
          <Tile name="fold-out" className="md:col-span-6 xl:col-span-8" bodyClassName="place-items-center">
            <FestivalProgramme />
          </Tile>
          <Tile name="elastic-type" className="md:col-span-6 xl:col-span-12">
            <ElasticType
              weights={[300, 900]}
              reach={1.1}
              className="type-display py-6 text-center text-[clamp(3.5rem,13vw,13rem)] leading-none" // design-ok: as wide as the page
            >
              Press down
            </ElasticType>
          </Tile>
          <Tile name="stamp" className="md:col-span-3 xl:col-span-4">
            <LeaveRequest />
          </Tile>
          <Tile name="slide-confirm" className="md:col-span-3 xl:col-span-4">
            <PayRent />
          </Tile>
          <Tile name="async-button" className="md:col-span-6 xl:col-span-4">
            <PublishRota />
          </Tile>
          <Tile name="flow-lines" replay className="max-md:hidden md:col-span-6 xl:col-span-8">
            <OneOrder />
          </Tile>
          <Tile name="dock" className="md:col-span-6 xl:col-span-4">
            <DrawingTools />
          </Tile>
          <Tile
            name="ticker"
            className="px-0 sm:px-0 md:col-span-6 xl:col-span-12 [&>div:first-child]:px-4 sm:[&>div:first-child]:px-6"
          >
            <OutOfTheOven />
          </Tile>
          <Tile name="reorder-list" className="max-md:hidden md:col-span-3 xl:col-span-4">
            <SetList />
          </Tile>
          <Tile name="stack-cards" className="max-md:hidden md:col-span-3 xl:col-span-4">
            <FlatViewing />
          </Tile>
          <Tile name="draw-in" replay className="md:col-span-6 xl:col-span-4">
            <RainwaterPlan />
          </Tile>
          <Tile name="hold-button" className="max-md:hidden md:col-span-3 xl:col-span-4">
            <DeleteRecording />
          </Tile>
          <Tile name="timed-undo" className="max-md:hidden md:col-span-3 xl:col-span-4">
            <SendIssue />
          </Tile>
          <Tile name="correction" replay className="max-md:hidden md:col-span-6 xl:col-span-4">
            <MovedDate />
          </Tile>
          <Tile name="scroll-ink" className="md:col-span-6 xl:col-span-12">
            <ScrollInk
              className={cn(
                'type-display mx-auto max-w-5xl py-16 text-center text-3xl leading-snug sm:text-5xl',
              )}
            >
              Movement has one job here: to show what changed. If nothing changed, nothing moves, and if you
              asked your computer for less motion, it all stands still.
            </ScrollInk>
          </Tile>
        </Sheet>
        <Every of="motion" first="print-in" />
      </ChapterSection>
    </div>
  )
}
