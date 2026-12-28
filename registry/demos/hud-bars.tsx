import { DropIcon, FireIcon, HeartIcon, LightningIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Hud, HudBar, HudCount } from '@/components/blocks/hud-bars'
import { HallScene } from '@/components/pages/game-scenes'
import { Button } from '@/components/ui/button'

/** The readouts over a scene. Take a hit, run, and strike a match to see them move. */
export function OverTheGame() {
  const [health, setHealth] = useState(80)
  const [breath, setBreath] = useState(100)
  const [matches, setMatches] = useState(5)
  return (
    <div className="p-4 sm:p-6">
      <div className="dark relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-background text-foreground sm:aspect-video">
        <HallScene label="A corridor with one open door" />
        <Hud
          upper={<p className="font-medium">Second floor, 02:40</p>}
          lower={
            <div className="grid w-40 gap-2 sm:w-64">
              <HudBar label="Health" value={health} parts={4} icon={<HeartIcon weight="fill" />} showValue />
              <HudBar
                label="Breath"
                value={breath}
                tone="stamina"
                icon={<LightningIcon weight="fill" />}
                showValue
              />
              <HudBar label="Oil" value={62} tone="supply" icon={<DropIcon weight="fill" />} showValue />
            </div>
          }
          lowerRight={
            <HudCount label="Matches" value={matches} max={7} spare={12} icon={<FireIcon weight="fill" />} />
          }
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setHealth((h) => (h <= 0 ? 100 : Math.max(0, h - 20)))}>
          Take a hit
        </Button>
        <Button variant="secondary" onClick={() => setBreath((b) => (b <= 10 ? 100 : b - 30))}>
          Run
        </Button>
        <Button variant="secondary" onClick={() => setMatches((m) => (m === 0 ? 7 : m - 1))}>
          Strike a match
        </Button>
      </div>
    </div>
  )
}
