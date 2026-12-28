import { ArticleHeader } from '@/components/blocks/article-header'
import { ArticleList } from '@/components/blocks/article-list'
import { TableOfContents } from '@/components/blocks/table-of-contents'
import { CodeBlock } from '@/components/ui/code-block'
import { Link } from '@/components/ui/link'
import { Prose } from '@/components/ui/prose'

/** Replace all of this with your own. The text itself is in ArticleBody below. */
const content = {
  site: { name: 'Lantern Room', href: '#home' },
  links: [
    { label: 'Articles', href: '#articles' },
    { label: 'The game', href: '#game' },
    { label: 'RSS', href: '#rss' },
  ],
  header: {
    title: 'The save that came back three seconds late',
    summary: 'Our game lost a door, a key and a player’s patience. The bug was one line, in the wrong order.',
    author: { name: 'Tove Aldana', href: '#tove' },
    date: '14 December 2026',
    dateTime: '2026-12-14',
    readingTime: '7 minutes',
    topic: { label: 'Saving and loading', href: '#saving' },
    caption:
      'One walk through the ground floor. Dots are saves. The thick line is what the player did after the last one, and what the crash took away.',
  },
  sections: [
    { id: 'report', label: 'The report' },
    { id: 'order', label: 'What we wrote, and when' },
    { id: 'crash', label: 'Crashing on purpose', level: 3 as const },
    { id: 'fix', label: 'Two files and a rename' },
    { id: 'rule', label: 'The rule we kept' },
  ],
  more: [
    {
      title: 'A door is three doors',
      href: '#door',
      summary: 'The one you see, the one you hear, and the one the monster knows about.',
      date: '22 Nov 2026',
      dateTime: '2026-11-22',
    },
    {
      title: 'Footsteps on a floor you cannot see',
      href: '#footsteps',
      summary: 'How far sound should carry through a closed house.',
      date: '1 Nov 2026',
      dateTime: '2026-11-01',
    },
  ],
}

/** The plan of a house, a walk through it, and the part of the walk that was lost. */
function FloorPlan() {
  return (
    <svg
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Floor plan of a house with six rooms. A dashed line walks from the front door through four rooms with five dots on it. After the last dot the line is thick, goes through a door and ends."
      className="block aspect-[3/2] w-full bg-sunken sm:aspect-[12/5]"
    >
      <g className="fill-none stroke-foreground" strokeWidth="7" strokeLinecap="square">
        <path d="M120 470V60H1080V470H680M600 470H120" />
        <path d="M430 60V150M430 230V300M430 380V470M120 300H250M330 300H430M430 300H560M640 300H760M760 60V180M760 260V300M760 300V350M760 430V470M760 300H900M980 300H1080" />
      </g>
      <g className="fill-none stroke-border-strong" strokeWidth="2">
        <path d="M430 230A80 80 0 0 0 350 150H430M330 300A80 80 0 0 1 250 380V300M640 300A80 80 0 0 0 560 220V300M760 260A80 80 0 0 0 840 180H760M980 300A80 80 0 0 1 900 380V300M680 470A80 80 0 0 0 600 390V470M430 380A80 80 0 0 0 510 300M760 430A80 80 0 0 1 680 350H760" />
        <path d="M160 100h110v56H160zM170 410h84v36h-84zM500 92h150v40H500zM960 96h84v120h-84zM960 412h90v28h-90z" />
      </g>
      <path
        d="M640 500C640 430 600 380 520 372S440 344 392 342 300 360 290 290 330 190 400 190 520 176 590 210 640 230 700 222 740 220 780 220"
        className="fill-none stroke-muted-foreground"
        strokeWidth="3"
        strokeDasharray="2 10"
        strokeLinecap="round"
      />
      <path
        d="M780 220C850 220 930 216 938 270S942 350 920 384 850 420 820 392"
        className="fill-none stroke-brand"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {[
        [604, 397],
        [392, 342],
        [292, 262],
        [505, 184],
        [780, 220],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="11" className="fill-sunken stroke-foreground" strokeWidth="4" />
      ))}
    </svg>
  )
}

function ArticleBody() {
  return (
    <>
      <p>
        The message was short. “I took the key, opened the door, the game crashed. Now the door is open and I
        do not have the key, and the drawer it was in is empty.” That should not be possible. A save is either
        from before the key or from after it.
      </p>
      <h2 id="report">The report</h2>
      <p>
        We could not make it happen. Nobody could, for two weeks, until someone pulled the power cable of a
        test machine by accident and came back to a house where every door stood open and every drawer was
        empty.
        <sup>
          <a href="#fn-cable" id="ref-cable" data-footnote-ref="" aria-describedby="fn-title">
            1
          </a>
        </sup>
      </p>
      <p>So it was not the crash that broke the save. It was the moment of the crash.</p>
      <h2 id="order">What we wrote, and when</h2>
      <p>
        A save in our game is one file with three parts: the rooms, the things in them, and what the player
        carries. We wrote them one after the other, straight over the old file.
      </p>
      <CodeBlock
        filename="save/write.ts"
        highlight={[3, 4, 5]}
        code={`export async function save(game: Game) {
  const file = await open(SLOT, 'w')
  await file.write(rooms(game))
  await file.write(items(game))
  await file.write(player(game)) // three seconds later, on an old disk
  await file.close()
}`}
      />
      <p>
        If the machine stops between the second and the third write, the file holds a new house and half a
        player. On our computers the gap was four milliseconds. On a slow disk with the music streaming from
        the same place, it was three seconds.
      </p>
      <h3 id="crash">Crashing on purpose</h3>
      <p>
        We added a switch that stops the program at a chosen point in the save, and tried every point. This is
        what came back.
      </p>
      <table>
        <thead>
          <tr>
            <th>Stopped after</th>
            <th>What loads</th>
            <th data-numeric>Chance per save</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Rooms</td>
            <td>New rooms, no things</td>
            <td data-numeric>1 in 900</td>
          </tr>
          <tr>
            <td>Things</td>
            <td>New rooms and things, old pockets</td>
            <td data-numeric>1 in 40</td>
          </tr>
          <tr>
            <td>Player</td>
            <td>A good save</td>
            <td data-numeric>Nearly always</td>
          </tr>
        </tbody>
      </table>
      <h2 id="fix">Two files and a rename</h2>
      <p>
        The repair is older than we are. Never write over the only good copy. Write a second file next to it,
        make sure it has reached the disk, and only then give it the old name. A rename either happens or does
        not. There is no half.
      </p>
      <CodeBlock
        filename="save/write.ts"
        code={`export async function save(game: Game) {
  const next = \`\${SLOT}.next\`
  await writeAll(next, [rooms(game), items(game), player(game)])
  await flush(next)
  await rename(next, SLOT)
}`}
      />
      <p>
        We also stopped doing it while a door is moving. That has nothing to do with the bug. It is just that
        a player who hears the disk wake up knows that something is about to happen.
      </p>
      <figure>
        <blockquote>A save is a promise about one moment. If it mixes two, it is not a save.</blockquote>
      </figure>
      <h2 id="rule">The rule we kept</h2>
      <ol>
        <li>Write to a new file. Leave the good one alone.</li>
        <li>Wait until the disk says it is done, not until the write call returns.</li>
        <li>Switch names, and keep the one before for a week.</li>
        <li>Test it by stopping the program, not by asking it to stop.</li>
      </ol>
      <p>
        The player got the key back by hand. We opened the save, put it in the right pocket, and mailed it
        with an apology and <Link href="#key">the tool we used</Link>, in case it helps you too.
      </p>
      <section data-footnotes="">
        <h2 id="fn-title" className="sr-only">
          Footnotes
        </h2>
        <ol>
          <li id="fn-cable">
            The cable was pulled by a vacuum cleaner. It is now part of the test plan.{' '}
            <a href="#ref-cable" data-footnote-backref="" aria-label="Back to the text">
              ↩
            </a>
          </li>
        </ol>
      </section>
    </>
  )
}

/** A long article: title and facts, a drawing, text with its sections beside it, and two more to read. */
export function ArticlePage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-8 gap-y-1 px-4 py-5 sm:px-6">
        <a href={content.site.href} className="type-display rounded-sm text-xl">
          {content.site.name}
        </a>
        <nav aria-label="Site" className="flex gap-5 text-sm">
          {content.links.map((l) => (
            <Link key={l.href} href={l.href} variant="quiet" className="py-2">
              {l.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:pt-20">
        <article>
          <ArticleHeader {...content.header} media={<FloorPlan />} />
          <div className="mt-10 gap-16 lg:mt-20 lg:grid lg:grid-cols-[minmax(0,1fr)_15rem]">
            <TableOfContents
              items={content.sections}
              className="lg:sticky lg:top-14 lg:order-last lg:self-start"
            />
            <Prose size="lg" face="display" className="max-lg:pt-8">
              <ArticleBody />
            </Prose>
          </div>
        </article>
        <ArticleList title="More from the house" posts={content.more} className="mt-28" />
      </main>
      <footer className="mx-auto mt-20 max-w-5xl px-4 pb-14 text-muted-foreground text-sm sm:px-6">
        <p className="max-w-[56ch]">
          Lantern Room is an invented studio, made up to show this page. Put your own name and one line about
          you here.
        </p>
      </footer>
    </div>
  )
}
