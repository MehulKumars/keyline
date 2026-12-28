import { GameHero } from '@/components/blocks/game-hero'
import { BoatScene } from '@/components/pages/game-scenes'
import clip from './media/pendulums.mp4'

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

/** The first week of a project: no key art yet. The stand-in says what is missing. */
export function BeforeTheArt() {
  return (
    <GameHero
      title="Saltmarsh"
      maker="Two people and a dog"
      line="Walk home across the marsh. The tide has read your map."
      release="In the making"
      platforms={[{ label: 'Wishlist on Steam', href: '#steam', icon: 'steam' }]}
    />
  )
}

/** The picture is the poster. The trailer waits for a press. */
export function WithTrailer() {
  return (
    <GameHero
      title="Herring Run"
      maker="Teodor Lind"
      line="Bring the boat home before the weather finds it."
      release="Out now"
      platforms={[{ label: 'Buy on Steam', href: '#steam', icon: 'steam' }]}
      media={<BoatScene label="A small boat on a dark swell, its lamp shining in the water" />}
      trailer={{ video: <video src={clip} controls muted />, length: '0:12' }}
    />
  )
}
