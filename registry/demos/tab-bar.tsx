'use client'

import { BookOpenIcon, MapTrifoldIcon, UserIcon, WavesIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { Empty, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/components/ui/item'
import { PhoneFrame } from '@/components/ui/safe-area'
import { ScreenHeader } from '@/components/ui/screen-header'
import { TabBar, TabBarItem } from '@/components/ui/tab-bar'

const spots = [
  ['Mill pond', 'Shallow, good with children', 17],
  ['Hollow bridge', 'Deep under the arch, strong flow after rain', 14],
  ['The gravel bank', 'Afternoon sun until six', 16],
  ['Weir steps', 'Closed while the sluice is open', 13],
  ['Long meadow', 'Ten minutes on foot from the bus', 16],
  ['Otter bend', 'Keep dogs on a lead until August', 15],
  ['Chapel pool', 'Cold all year, no shade', 12],
  ['Old ferry landing', 'Wooden ladder on the left side', 16],
  ['Willow island', 'Reached by swimming only', 15],
  ['Lower lock', 'Boats pass here, stay near the wall', 17],
  ['Reed corner', 'Soft ground, bring shoes', 18],
] as const

const words: Record<string, [string, string]> = {
  map: ['No map saved yet', 'Open the map once with a connection and it stays on this phone.'],
  log: ['Two swims to write down', 'Friday at Mill pond and Sunday at Otter bend have no notes yet.'],
  you: ['Not signed in', 'Your log is kept on this phone only.'],
}

/** Scroll down and the bar steps aside. Press the open place again to go back to the top. */
export function SwimmingSpots() {
  const [place, setPlace] = useState('spots')
  const scroller = useRef<HTMLDivElement>(null)
  return (
    <PhoneFrame>
      <div
        ref={scroller}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
        tabIndex={0}
        role="region"
        aria-label={place}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-24 -outline-offset-2"
      >
        {place === 'spots' ? (
          <>
            <ScreenHeader title="Swimming spots" description="Water measured this morning" />
            <ItemGroup className="px-5">
              {spots.map(([name, about, degrees]) => (
                <Item key={name}>
                  <ItemContent>
                    <ItemTitle>{name}</ItemTitle>
                    <ItemDescription>{about}</ItemDescription>
                  </ItemContent>
                  <span className="text-lg tabular-nums">{degrees}°</span>
                </Item>
              ))}
            </ItemGroup>
          </>
        ) : (
          <Empty className="pt-40">
            <EmptyTitle>{words[place]?.[0]}</EmptyTitle>
            <EmptyDescription>{words[place]?.[1]}</EmptyDescription>
          </Empty>
        )}
      </div>
      <TabBar
        value={place}
        onValueChange={setPlace}
        onReselect={() => scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })}
        scroller={scroller}
      >
        <TabBarItem value="map" icon={MapTrifoldIcon} label="Map" />
        <TabBarItem value="spots" icon={WavesIcon} label="Spots" />
        <TabBarItem value="log" icon={BookOpenIcon} label="Log" badge={2} badgeLabel="without notes" />
        <TabBarItem value="you" icon={UserIcon} label="You" badge badgeLabel="needs attention" />
      </TabBar>
    </PhoneFrame>
  )
}
