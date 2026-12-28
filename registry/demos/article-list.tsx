import { ArticleList } from '@/components/blocks/article-list'
import { Link } from '@/components/ui/link'

const posts = [
  {
    title: 'The bench that had to fit through a stair',
    href: '#bench',
    summary: 'Three joints that come apart without tools, and the one that squeaked.',
    date: '30 Nov 2026',
    dateTime: '2026-11-30',
    topic: 'Furniture',
  },
  {
    title: 'What a plane iron tells you when it chatters',
    href: '#iron',
    summary: 'It is nearly always the mouth, and nearly never the steel.',
    date: '9 Nov 2026',
    dateTime: '2026-11-09',
    topic: 'Tools',
  },
  {
    title: 'Oil, wax or nothing',
    href: '#oil',
    summary: 'Six boards on a south-facing windowsill for a year.',
    date: '14 Oct 2026',
    dateTime: '2026-10-14',
    topic: 'Finishing',
  },
  {
    title: 'Drying ash in a shed with a hole in the roof',
    href: '#ash',
    date: '2 Sep 2026',
    dateTime: '2026-09-02',
    topic: 'Wood',
  },
]

/** The end of a log: growth rings with a crack to the bark. */
function Rings() {
  return (
    <svg
      viewBox="0 0 640 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="bg-brand-soft"
    >
      {Array.from({ length: 15 }, (_, i) => {
        const r = 18 + i * 21 + (i % 3) * 4
        const wob = (a: number) => r * (1 + 0.035 * Math.sin(a * 3 + 1) + 0.02 * Math.sin(a * 5 + i))
        const at = (a: number) => `${270 + wob(a) * 1.12 * Math.cos(a)},${214 + wob(a) * Math.sin(a)}`
        const pts = Array.from({ length: 73 }, (_, n) => at((n / 72) * Math.PI * 2))
        return (
          <polyline
            key={i}
            points={pts.join(' ')}
            className="fill-none stroke-brand"
            strokeWidth={i % 4 === 2 ? 4 : 1.5}
          />
        )
      })}
      <path
        d="M270 214 L388 150 L470 118 L640 40 L640 74 L474 128 L392 160 Z"
        className="fill-brand-soft stroke-brand"
        strokeWidth="1.5"
      />
    </svg>
  )
}

/** One post to start with, then the rest by date. */
export function Workshop() {
  return (
    <div className="px-4 py-14 sm:px-6">
      <ArticleList
        title="Notes from the workshop"
        titleAs="h1"
        description="Mostly wood, sometimes the tools that ruin it."
        action={<Link href="#feed">Follow by RSS</Link>}
        featured={{
          title: 'Reading the end of a board',
          href: '#rings',
          summary:
            'The rings tell you which way it will bend, where it will split, and which side was towards the sun. Ten minutes with a pencil saves the whole table.',
          date: '19 Dec 2026',
          dateTime: '2026-12-19',
          readingTime: '10 minutes',
          media: <Rings />,
        }}
        posts={posts}
      />
    </div>
  )
}

/** Without a featured post, as a section of another page. */
export function OnlyTheList() {
  return (
    <div className="px-4 py-14 sm:px-6">
      <ArticleList title="Lately" posts={posts.slice(0, 3)} action={<Link href="#all">All notes</Link>} />
    </div>
  )
}
