import { Tabs } from '@base-ui/react/tabs'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import type { PartLine } from '../lib/catalog'
import { type ChapterId, chapterById, picture } from '../lib/chapters'
import { ChapterSection } from './chapter'

export function PictureLink({ part, className }: { part: PartLine; className?: string }) {
  return (
    <li className={className}>
      <Link to={`/parts/${part.name}`} className="group block rounded-lg outline-offset-4">
        <img
          src={picture(part.name)}
          alt=""
          width={960}
          height={600}
          loading="lazy"
          decoding="async"
          className="image-edge aspect-[8/5] w-full rounded-lg bg-muted object-cover object-top"
        />
        <span className="mt-2 block text-pretty text-sm group-hover:text-brand-text">{part.title}</span>
      </Link>
    </li>
  )
}

/** More than this many pictures of one kind, and people stop looking. The rest is there by name. */
const MOST = 12

/** What says most about its kind comes first. The others follow by name. */
const FIRST = [
  'hero-demo',
  'hero-media',
  'hero-statement',
  'feature-pair',
  'feature-story',
  'how-it-works',
  'pricing',
  'gallery',
  'comparison',
]
const rank = (p: PartLine) => (FIRST.indexOf(p.name) + 1 || FIRST.length + 1) - 1

function Kind({ parts: all }: { parts: PartLine[] }) {
  const parts = [...all].sort((a, b) => rank(a) - rank(b))
  const rest = parts.slice(MOST)
  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 md:grid-cols-3 2xl:grid-cols-4">
        {parts.slice(0, MOST).map((p) => (
          <PictureLink key={p.name} part={p} />
        ))}
      </ul>
      {rest.length > 0 && (
        <p className="mt-8 max-w-[80ch] text-pretty text-muted-foreground">
          Also:{' '}
          {rest.map((p, i) => (
            <span key={p.name}>
              <Link
                to={`/parts/${p.name}`}
                className="text-foreground decoration-brand-line underline-offset-4 hover:text-brand-text hover:underline"
              >
                {p.title}
              </Link>
              {i < rest.length - 1 ? ', ' : '.'}
            </span>
          ))}
        </p>
      )}
    </>
  )
}

/** What a site or an app is made of, by the kind of thing you are building. */
export default function Sections() {
  const id: ChapterId = 'sections'
  const { groups } = chapterById(id)
  return (
    <ChapterSection id={id}>
      <Tabs.Root
        defaultValue={groups[0]?.name}
        orientation="vertical"
        className="grid gap-x-12 gap-y-6 px-4 pb-10 sm:px-6 lg:grid-cols-[13rem_minmax(0,1fr)]"
      >
        <Tabs.List
          aria-label="Kinds of sections"
          className="no-scrollbar flex gap-1 self-start max-lg:-mx-4 max-lg:overflow-x-auto max-lg:px-4 lg:sticky lg:top-32 lg:grid"
        >
          {groups.map((g) => (
            <Tabs.Tab
              key={g.name}
              value={g.name}
              className="flex h-9 shrink-0 cursor-pointer items-center justify-between gap-3 whitespace-nowrap rounded-md px-3 text-muted-foreground text-sm hover:bg-accent hover:text-foreground data-active:bg-brand-soft data-active:font-medium data-active:text-brand-text"
            >
              {g.name}
              <span className="font-normal text-xs tabular-nums">{g.parts.length}</span>
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {groups.map((g) => (
          <Tabs.Panel key={g.name} value={g.name} className="min-w-0">
            <Kind parts={g.parts} />
          </Tabs.Panel>
        ))}
      </Tabs.Root>
    </ChapterSection>
  )
}

/** Every page there is, side by side. A phone shows the first twelve. */
export function Pages() {
  const parts = chapterById('pages').groups.flatMap((g) => g.parts)
  return (
    <ChapterSection id="pages">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 px-4 pb-10 sm:gap-x-6 sm:px-6 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
        {parts.map((p, i) => (
          <PictureLink key={p.name} part={p} className={cn(i >= 12 && 'max-md:hidden')} />
        ))}
      </ul>
      <p className="px-4 pb-10 md:hidden">
        <Link to="/parts#page" className="text-brand-text underline underline-offset-4">
          See all {parts.length} pages
        </Link>
      </p>
    </ChapterSection>
  )
}
