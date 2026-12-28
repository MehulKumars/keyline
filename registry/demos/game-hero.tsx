import { GameHero } from '@/components/blocks/game-hero'
import { BoatScene } from '@/components/pages/game-scenes'

/** Key art, title, where to get it, and what may be hard to take. */
export function HerringRun() {
  return (
    <GameHero
      title="Herring Run"
      maker="Teodor Lind"
      line="Bring the boat home before the weather finds it."
      release="Out now"
      warning="Storms, deep water and being alone. No jump scares."
      platforms={[
        { label: 'Buy on Steam', href: '#steam', icon: 'steam', note: 'Windows, Linux and Steam Deck' },
        { label: 'Try the first trip', href: '#demo', icon: 'download' },
      ]}
      media={<BoatScene label="A small boat on a dark swell, its lamp shining in the water" />}
    />
  )
}
