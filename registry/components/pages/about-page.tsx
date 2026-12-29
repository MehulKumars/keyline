import { SiteFooter } from '@/components/blocks/site-footer'
import { SiteHeader } from '@/components/blocks/site-header'
import { Link } from '@/components/ui/link'

/** Replace with your own story. Keep it in the first person and leave out what is not true. */
const content = {
  name: 'Kiln Queue',
  links: [
    { label: 'Pricing', href: '/pricing' },
    { label: 'Help', href: '/help' },
    { label: 'About', href: '/about', current: true },
  ],
  opening:
    'We are two potters who write software. We share one kiln with 23 other people, and for years the queue for it was a sheet of paper on a nail.',
  why: {
    title: 'Why we made it',
    paragraphs: [
      'The paper worked until somebody turned it over. Then a bisque load went in with a glaze load, a shelf of other people’s cups was lost, and nobody could say whose mistake it was. It was the paper’s.',
      'We wrote the first Kiln Queue for our own studio over a winter. It did one thing: it showed which shelves were taken, and by whom. Then we let the studio next door use it.',
      'It is still small on purpose. If a feature would not help somebody standing next to a hot kiln with clay on their hands, we leave it out.',
    ],
  },
  work: {
    title: 'How we work',
    rules: [
      {
        rule: 'We fire on Thursdays',
        means: 'So nothing new goes out on a Thursday or a Friday. If it breaks, we want to be at a desk.',
      },
      {
        rule: 'No investors',
        means: 'Studios pay for it, and that pays for us. There is nobody else we have to please.',
      },
      {
        rule: 'Your log is yours',
        means:
          'Every firing can be exported as a plain spreadsheet, on the free plan too, also after you leave.',
      },
      {
        rule: 'We say no in writing',
        means: 'When we decide against an idea, we answer the person who sent it and say why.',
      },
    ],
  },
  people: {
    title: 'Who to ask',
    note: 'Placeholders. Put in the people who really answer.',
    list: [
      {
        name: 'First person',
        does: 'Writes the software. Ask about sensors, exports and anything that looks broken. Makes teapots that pour badly.',
        email: 'software@example.com',
      },
      {
        name: 'Second person',
        does: 'Talks to studios and sends the bills. Ask about moving from paper, prices and schools. Makes very large bowls.',
        email: 'studios@example.com',
      },
    ],
  },
}

export function AboutPage() {
  const { why, work, people } = content
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteHeader
        logo={<span className="font-semibold text-lg">{content.name}</span>}
        homeLabel={`${content.name}, front page`}
        links={content.links}
      />
      <main className="mx-auto w-full max-w-[var(--page-width,72rem)] px-4 sm:px-6">
        {/* The opening is the loud thing: a whole sentence, set as large as a headline. */}
        <h1 className="sr-only">About {content.name}</h1>
        <p className="type-display max-w-[27ch] text-pretty py-16 text-4xl sm:py-28 sm:text-6xl">
          {content.opening}
        </p>

        <section className="grid gap-x-16 gap-y-5 border-t py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:py-20">
          <h2 className="font-semibold text-xl">{why.title}</h2>
          <div className="grid max-w-[60ch] gap-5 text-lg">
            {why.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <section className="border-t py-14 sm:py-20">
          <h2 className="font-semibold text-xl">{work.title}</h2>
          <dl className="mt-8 grid gap-8">
            {work.rules.map((r) => (
              <div
                key={r.rule}
                className="grid items-baseline gap-x-16 gap-y-1 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
              >
                <dt className="type-display text-2xl">{r.rule}</dt>
                <dd className="max-w-[60ch] text-muted-foreground">{r.means}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="grid gap-x-16 gap-y-8 border-t py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:py-20">
          <div>
            <h2 className="font-semibold text-xl">{people.title}</h2>
            <p className="mt-1 text-muted-foreground text-sm">{people.note}</p>
          </div>
          <ul className="grid gap-8">
            {people.list.map((p) => (
              <li key={p.email} className="max-w-[60ch]">
                <h3 className="font-semibold text-lg">{p.name}</h3>
                <p className="mt-1">{p.does}</p>
                <Link href={`mailto:${p.email}`} className="mt-2 inline-block">
                  {p.email}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter
        links={[
          { label: 'Contact', href: '/contact' },
          { label: 'Terms', href: '/terms' },
          { label: 'Status', href: '/status' },
        ]}
        note="Kiln Queue and its story are invented for this page."
      />
    </div>
  )
}
