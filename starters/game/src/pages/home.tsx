import { GameHero } from '@/components/blocks/game-hero'
import { MediaStrip } from '@/components/blocks/media-strip'
import { PlatformLinks } from '@/components/blocks/platform-links'
import { ReleaseTimeline } from '@/components/blocks/release-timeline'
import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'
import { Link } from '@/components/ui/link'
import { devlog, home, site } from '../content'
import { Art } from '../site/art'
import { Frame } from '../site/frame'

export function Home() {
  const [latest] = devlog.entries
  return (
    <Frame over>
      <GameHero
        title={site.name}
        line={site.description}
        media={<Art of={home.art} />}
        sound={home.sound}
        release={home.release}
        warning={home.warning}
        platforms={home.platforms}
      />
      <section className="mx-auto grid max-w-7xl gap-x-14 gap-y-6 px-4 pt-24 sm:px-8 lg:grid-cols-2 lg:pt-36">
        {home.pitch.map((p, i) => (
          <p
            key={p}
            className={i ? 'max-w-[52ch] self-end text-lg text-muted-foreground' : 'max-w-[34ch] text-2xl'}
          >
            {p}
          </p>
        ))}
      </section>
      <MediaStrip
        title={home.picturesTitle}
        items={home.pictures.map((p) => ({ label: p.caption, media: <Art of={p.art} /> }))}
        className="mt-24 [--edge:1rem] sm:[--edge:2rem] lg:mt-32"
      />
      <div className="mx-auto grid max-w-7xl gap-28 px-4 pt-28 pb-16 sm:px-8 lg:gap-36 lg:pt-36">
        <ReleaseTimeline title={home.milestonesTitle} milestones={home.milestones} />
        <section className="grid gap-14 lg:grid-cols-2">
          <div>
            <h2 className="type-display text-4xl">{home.needsTitle}</h2>
            <DescriptionList className="mt-6 border-y">
              {home.needs.map((n) => (
                <DescriptionItem key={n.name} term={n.name}>
                  {n.value}
                </DescriptionItem>
              ))}
            </DescriptionList>
          </div>
          <div>
            <h2 className="type-display text-4xl">{home.warningsTitle}</h2>
            <ul className="mt-6 grid gap-4">
              {home.warnings.map((w) => (
                <li key={w} className="max-w-[48ch] text-muted-foreground">
                  {w}
                </li>
              ))}
            </ul>
          </div>
        </section>
        {latest && (
          <section>
            <h2 className="type-display text-4xl">From the devlog</h2>
            <p className="mt-6">
              <Link href={`/devlog/${latest.slug}`} className="font-semibold text-xl">
                {latest.title}
              </Link>
            </p>
            <p className="mt-2 max-w-[52ch] text-muted-foreground">{latest.summary}</p>
          </section>
        )}
        <section aria-label="Get the game">
          <PlatformLinks links={home.platforms} layout="list" />
        </section>
      </div>
    </Frame>
  )
}
