'use client'

import { DropIcon, FireIcon } from '@phosphor-icons/react'
import { useEffect, useRef } from 'react'
import { DialogueBox, type DialogueLine } from '@/components/blocks/dialogue-box'
import { GameHero } from '@/components/blocks/game-hero'
import { Hud, HudBar, HudCount } from '@/components/blocks/hud-bars'
import { MediaStrip, type StripItem } from '@/components/blocks/media-strip'
import { type PlatformLink, PlatformLinks } from '@/components/blocks/platform-links'
import { type Milestone, ReleaseTimeline } from '@/components/blocks/release-timeline'
import { HallScene, HouseScene, StairScene } from '@/components/pages/game-scenes'
import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'
import { Link } from '@/components/ui/link'

/** Replace with your own game. The scenes are drawings; use your key art, screenshots and Loop videos. */
const content: {
  title: string
  maker: string
  line: string
  release: string
  warning: string
  platforms: PlatformLink[]
  pitch: string[]
  talk: DialogueLine[]
  shots: StripItem[]
  milestones: Milestone[]
  needs: { name: string; value: string }[]
  warnings: string[]
  links: { label: string; href: string }[]
} = {
  title: 'Lamp Oil',
  maker: 'Lantern Room',
  line: 'One lamp, forty minutes of oil, and a house with more rooms than yesterday.',
  release: 'Autumn 2027',
  warning: 'Darkness, being followed, one loud noise that you can switch off. No gore.',
  platforms: [
    { label: 'Wishlist on Steam', href: '#steam', icon: 'steam', note: 'Windows and Linux' },
    { label: 'Play the demo', href: '#demo', icon: 'download', note: '25 minutes, 900 MB' },
  ],
  pitch: [
    'You are paid to count the rooms of a house nobody has bought. The list says eleven. On the first night you find twelve.',
    'Light is the only thing you own. Turn it up and you see more, turn it down and it lasts longer. Something in the house has noticed which one you do.',
  ],
  talk: [
    {
      id: 'a',
      who: 'Mrs. Vane',
      text: 'You are the one who counts. Good. Did they tell you about the hall?',
    },
    {
      id: 'b',
      who: 'Mrs. Vane',
      text: 'Nine doors, all shut. If one is open, it was not you.',
      choices: [
        { label: 'What is behind the open one?', to: 'c' },
        { label: 'I will only count them.', to: 'd' },
        { label: 'Say nothing, and turn the lamp down', to: 'e' },
      ],
    },
    {
      id: 'c',
      who: 'Mrs. Vane',
      text: 'A room. There is always a room. That is what is wrong with it.',
      to: 'f',
    },
    {
      id: 'd',
      who: 'Mrs. Vane',
      text: 'The last one said that too. His list is still on the table. It has fourteen lines.',
      to: 'f',
    },
    {
      id: 'e',
      text: 'She stops talking. In the dark you can hear that she is no longer standing where she was.',
      to: 'f',
    },
    { id: 'f', who: 'Mrs. Vane', text: 'Mind the oil.', to: 'a' },
  ],
  shots: [
    {
      label: 'The cellar stair, which was shorter yesterday.',
      media: (
        <Shot oil={31} breath={46} matches={2}>
          <StairScene />
        </Shot>
      ),
    },
    {
      label: 'Outside. You may leave whenever you like.',
      media: (
        <Shot oil={88} breath={100} matches={7}>
          <HouseScene />
        </Shot>
      ),
    },
    {
      label: 'The hall on the second floor. One door is open.',
      media: (
        <Shot oil={64} breath={90} matches={5}>
          <HallScene />
        </Shot>
      ),
    },
  ],
  milestones: [
    {
      when: 'March 2026',
      title: 'First night playable',
      text: 'Eleven rooms, one of them wrong.',
      state: 'done',
    },
    {
      when: 'December 2026',
      title: 'Demo',
      text: 'The first 25 minutes, free, with saves that carry over.',
      state: 'now',
    },
    {
      when: 'Summer 2027',
      title: 'Closed test',
      text: 'For people who left an address in the demo.',
      state: 'next',
    },
    { when: 'Autumn 2027', title: 'Release', text: 'All seven nights.', state: 'next' },
  ],
  needs: [
    { name: 'System', value: 'Windows 10 or later, or a current Linux' },
    { name: 'Graphics', value: 'GTX 1060 or RX 580, 6 GB' },
    { name: 'Memory', value: '8 GB' },
    { name: 'Disk', value: '6 GB, and an SSD if you can' },
    { name: 'Controls', value: 'Gamepad, or keyboard and mouse. All keys can be changed' },
    { name: 'Languages', value: 'English, German and Hindi text, English voices' },
  ],
  warnings: [
    'It is dark, and you are followed. You are never caught on screen.',
    'One loud noise, on the fourth night. A switch in the settings takes it out and leaves a light instead.',
    'Flicker can be turned off. The lamp then stays steady.',
    'No blood, no harm to animals or children.',
  ],
  links: [
    { label: 'Press kit', href: '#press' },
    { label: 'How we make it', href: '#journal' },
    { label: 'Write to us', href: '#contact' },
  ],
}

/** A screenshot stand-in: a scene with the real readouts on top. */
function Shot({
  children,
  oil,
  breath,
  matches,
}: {
  children: React.ReactNode
  oil: number
  breath: number
  matches: number
}) {
  return (
    <div className="dark relative size-full bg-background">
      {children}
      <Hud
        aria-hidden
        lower={
          <div className="grid w-32 gap-2 sm:w-44">
            <HudBar label="Oil" tone="supply" value={oil} low={0.35} icon={<DropIcon weight="fill" />} />
            <HudBar
              label="Breath"
              tone="stamina"
              value={breath}
              className="pl-7.5 opacity-70 [&>span]:h-1.5"
            />
          </div>
        }
        lowerRight={<HudCount label="Matches" value={matches} max={7} icon={<FireIcon weight="fill" />} />}
      />
    </div>
  )
}

/** Wind, made in the browser from noise, so there is no file to load. Returns a switch for it. */
function useWind() {
  const wind = useRef<{ context: AudioContext; volume: GainNode } | null>(null)
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(
    () => () => {
      clearTimeout(rest.current)
      wind.current?.context.close()
      wind.current = null
    },
    [],
  )
  return (on: boolean) => {
    if (on && !wind.current) {
      const context = new AudioContext()
      const noise = context.createBuffer(1, context.sampleRate * 6, context.sampleRate)
      const data = noise.getChannelData(0)
      let low = 0
      for (let i = 0; i < data.length; i++) {
        low = (low + 0.02 * (Math.random() * 2 - 1)) / 1.02
        data[i] = low * 3
      }
      const source = new AudioBufferSourceNode(context, { buffer: noise, loop: true })
      const filter = new BiquadFilterNode(context, { type: 'lowpass', frequency: 420, Q: 3 })
      const gust = new OscillatorNode(context, { frequency: 0.09 })
      const depth = new GainNode(context, { gain: 230 })
      const volume = new GainNode(context, { gain: 0 })
      gust.connect(depth).connect(filter.frequency)
      source.connect(filter).connect(volume).connect(context.destination)
      source.start()
      gust.start()
      wind.current = { context, volume }
    }
    const w = wind.current
    if (!w) return
    clearTimeout(rest.current)
    if (on) w.context.resume()
    // After the fade there is nothing left to compute.
    else rest.current = setTimeout(() => w.context.suspend(), 800)
    w.volume.gain.setTargetAtTime(on ? 0.5 : 0, w.context.currentTime, on ? 0.9 : 0.12)
  }
}

/** The site of one game. The house comes first, then a talk you can play, pictures, and everything a careful buyer asks. */
export function GamePage() {
  const wind = useWind()
  return (
    <div className="dark min-h-dvh bg-background text-foreground">
      <main>
        <GameHero
          title={content.title}
          maker={content.maker}
          line={content.line}
          release={content.release}
          warning={content.warning}
          platforms={content.platforms}
          media={
            <HouseScene label="A house on a hill at night. One window is lit. A lamp moves over the path, and there are footprints." />
          }
          onSound={wind}
        />
        <section className="mx-auto grid max-w-7xl gap-x-14 gap-y-6 px-4 pt-24 sm:px-8 lg:grid-cols-2 lg:pt-36">
          {content.pitch.map((p, i) => (
            <p
              key={p}
              className={i ? 'max-w-[52ch] self-end text-lg text-muted-foreground' : 'max-w-[34ch] text-2xl'}
            >
              {p}
            </p>
          ))}
        </section>

        <section aria-label="Talk to Mrs. Vane" className="relative isolate mt-24 lg:mt-32">
          <div className="absolute inset-0 -z-10">
            <HallScene />
          </div>
          <div className="mx-auto flex min-h-[38rem] max-w-7xl items-end px-4 py-8 sm:px-8 sm:py-12">
            <DialogueBox lines={content.talk} className="mx-auto" />
          </div>
        </section>

        <MediaStrip
          title="Pictures from the game"
          items={content.shots}
          className="mt-5 [--edge:1rem] sm:[--edge:2rem]"
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <ReleaseTimeline
            title="Where it stands"
            milestones={content.milestones}
            className="mt-28 lg:mt-36"
          />

          <section className="mt-28 grid gap-x-14 gap-y-14 lg:mt-36 lg:grid-cols-2">
            <div>
              <h2 className="type-display text-4xl">Will it run</h2>
              <DescriptionList className="mt-6 border-y">
                {content.needs.map((n) => (
                  <DescriptionItem key={n.name} term={n.name}>
                    {n.value}
                  </DescriptionItem>
                ))}
              </DescriptionList>
            </div>
            <div>
              <h2 className="type-display text-4xl">Will it be too much</h2>
              <ul className="mt-6 grid gap-4">
                {content.warnings.map((w) => (
                  <li key={w} className="max-w-[48ch] text-muted-foreground">
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-label="Get the game" className="mt-28 lg:mt-36">
            <PlatformLinks links={content.platforms} layout="list" />
          </section>
        </div>
      </main>
      <footer className="mx-auto flex max-w-7xl flex-wrap justify-between gap-x-8 gap-y-3 px-4 py-14 text-sm sm:px-8">
        <p className="text-muted-foreground">Lamp Oil and Lantern Room are invented for this page.</p>
        <ul className="flex flex-wrap gap-x-6">
          {content.links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} variant="quiet" className="inline-block py-1">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  )
}
