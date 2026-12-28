'use client'

/*
 * Who is looking: a developer about to run a database migration on a busy table, a little nervous.
 * What they came to do: find out if this change will lock the table, and for how long.
 * What they must see first: a migration, and the plain answer to it. So the product is the opening.
 */
import { useState } from 'react'
import { ClosingAction } from '@/components/blocks/closing-action'
import { Comparison } from '@/components/blocks/comparison'
import { FeatureIndex } from '@/components/blocks/feature-index'
import { HeroDemo } from '@/components/blocks/hero-demo'
import { HowItWorks } from '@/components/blocks/how-it-works'
import { LogoRow } from '@/components/blocks/logo-row'
import { SiteFooter } from '@/components/blocks/site-footer'
import { SiteHeader } from '@/components/blocks/site-header'
import { Badge } from '@/components/ui/badge'
import { CodeBlock } from '@/components/ui/code-block'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { buttonVariants } from '@/lib/button-variants'

/** Replace all of this with your own. Every sentence on the page comes from here. */
const content = {
  name: 'Drydock',
  links: [
    { label: 'Checks', href: '#checks' },
    { label: 'Compared', href: '#compared' },
    { label: 'Documentation', href: 'https://example.com/drydock/docs' },
    { label: 'Source', href: 'https://example.com/drydock/source' },
  ],
  action: { label: 'Install Drydock', href: '#install' },
  title: 'See what a Postgres migration will lock before you run it',
  detail:
    'Pick another change to see how the answer moves. On your machine it reads your own migration files, and the table sizes if you let it.',
  cases: [
    {
      id: 'index',
      label: 'Add an index',
      file: '0042_orders_placed_at.sql',
      sql: 'CREATE INDEX orders_placed_at\n  ON orders (placed_at);',
      verdict: 'Blocks writes',
      tone: 'warning',
      says: 'Nobody can place an order until the index is built. Reading still works.',
      facts: [
        ['Lock', 'SHARE on orders'],
        ['Held for', 'The whole build'],
        ['Waits behind', 'Any open write'],
      ],
      instead: 'CREATE INDEX CONCURRENTLY orders_placed_at\n  ON orders (placed_at);',
      because: 'Builds beside the traffic. It takes longer and must run outside a transaction.',
    },
    {
      id: 'type',
      label: 'Change a type',
      file: '0043_orders_id_bigint.sql',
      sql: 'ALTER TABLE orders\n  ALTER COLUMN id TYPE bigint;',
      verdict: 'Blocks everything',
      tone: 'destructive',
      says: 'Postgres writes the whole table again. Until it is done, nobody can read it or write to it.',
      facts: [
        ['Lock', 'ACCESS EXCLUSIVE on orders'],
        ['Held for', 'The whole rewrite'],
        ['Waits behind', 'Any open query'],
      ],
      instead: 'ALTER TABLE orders\n  ADD COLUMN id_new bigint;',
      because: 'Fill the new column in small batches, then swap the names in a short transaction.',
    },
    {
      id: 'column',
      label: 'Add a column',
      file: '0044_orders_note.sql',
      sql: 'ALTER TABLE orders\n  ADD COLUMN note text;',
      verdict: 'Safe, with a time limit',
      tone: 'success',
      says: 'Only the catalog changes, so the lock is over at once. It can still queue behind a slow query.',
      facts: [
        ['Lock', 'ACCESS EXCLUSIVE on orders'],
        ['Held for', 'A moment'],
        ['Waits behind', 'Any open query'],
      ],
      instead: "SET lock_timeout = '2s';\nALTER TABLE orders\n  ADD COLUMN note text;",
      because: 'Gives up after two seconds, so a waiting change never holds up everyone behind it.',
    },
  ],
  reads: ['Plain SQL', 'Rails', 'Django', 'Prisma', 'Flyway', 'Alembic'],
  checks: [
    {
      title: 'Locks',
      items: [
        { name: 'Which lock', detail: 'The exact mode for every statement, and what it blocks' },
        {
          name: 'Which tables',
          detail: 'Also the ones you did not write, such as the far side of a foreign key',
        },
        { name: 'The queue', detail: 'Marks changes that wait behind long queries without a time limit' },
        { name: 'One transaction', detail: 'Adds up locks that are all held until the last line' },
      ],
    },
    {
      title: 'Rewrites',
      items: [
        { name: 'Type changes', detail: 'Tells the ones that rewrite the table from the ones that do not' },
        { name: 'Defaults', detail: 'Finds defaults that change per row, such as a random id' },
        { name: 'Constraints', detail: 'Suggests NOT VALID first and VALIDATE later' },
      ],
    },
    {
      title: 'Going back',
      items: [
        { name: 'Lost data', detail: 'Stops on dropped columns that a running version still reads' },
        { name: 'No way down', detail: 'Lists changes that cannot be undone by the next migration' },
      ],
    },
  ],
}
type Case = (typeof content.cases)[number]

function Wordmark() {
  return (
    <span className="flex items-center gap-2.5 font-semibold text-lg">
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-6 fill-none stroke-current"
        strokeWidth="2.5"
      >
        <path d="M2 4v16h20V4M7 11h10l-2 5H9Z" />
      </svg>
      {content.name}
    </span>
  )
}

const Install = ({ size = 'md' }: { size?: 'md' | 'lg' }) => (
  <a href={content.action.href} className={buttonVariants({ size })}>
    {content.action.label}
  </a>
)

function Answer({ of: c }: { of: Case }) {
  return (
    <div className="grid content-start gap-5" aria-live="polite">
      <div className="grid justify-items-start gap-3">
        <Badge variant={c.tone as 'warning'} dot>
          {c.verdict}
        </Badge>
        <p className="min-h-[3lh] font-semibold text-xl">{c.says}</p>
      </div>
      <dl className="text-sm">
        {c.facts.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[7rem_minmax(0,1fr)] border-t py-2">
            <dt className="text-muted-foreground">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function LockReader() {
  const [id, setId] = useState('index')
  const now = content.cases.find((c) => c.id === id) as Case
  return (
    <div className="panel overflow-hidden">
      <div className="border-b px-4 py-3 sm:px-6">
        <ToggleGroup
          aria-label="Migration"
          value={[id]}
          onValueChange={([next]) => next && setId(next)}
          className="max-sm:w-full"
        >
          {content.cases.map((c) => (
            <ToggleGroupItem key={c.id} value={c.id}>
              {c.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <div className="grid gap-x-12 gap-y-8 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <div className="grid content-start gap-6">
          <CodeBlock filename={now.file} code={now.sql} />
          <div className="grid gap-2.5">
            <p className="font-semibold">Run this instead</p>
            <CodeBlock code={now.instead} defaultWrap />
            <p className="max-w-[58ch] text-muted-foreground text-sm">{now.because}</p>
          </div>
        </div>
        <Answer of={now} />
      </div>
    </div>
  )
}

function PullRequestNote() {
  return (
    <div className="panel p-5 sm:p-6">
      <p className="font-semibold">Drydock found 1 statement that blocks writes</p>
      <p className="mt-2 max-w-[56ch] text-muted-foreground">
        <code className="font-mono text-foreground text-sm">0042_orders_placed_at.sql</code>, line 1. The
        table has 48 million rows in production, so expect this to take minutes.
      </p>
      <p className="mt-4 border-t pt-3 text-sm">
        The check stays red until the line changes, or until someone writes{' '}
        <code className="font-mono">drydock: accept</code> with a reason.
      </p>
    </div>
  )
}

export function LandingTool() {
  return (
    <>
      <SiteHeader
        logo={<Wordmark />}
        homeLabel={`${content.name}, home`}
        links={content.links}
        action={<Install />}
        sticky
      />
      <main>
        <HeroDemo title={content.title} detail={content.detail} action={<Install size="lg" />}>
          <LockReader />
        </HeroDemo>
        <LogoRow label="Reads migrations from" items={content.reads.map((name) => ({ name }))} />
        <div id="install">
          <HowItWorks
            title="Set it up once, then forget it is there"
            steps={[
              {
                title: 'Try it on your last migration',
                body: 'One program with no server. It does not need a database to give the first answer.',
                picture: <CodeBlock code="npx @example/drydock check db/migrations" defaultWrap />,
              },
              {
                title: 'Add it to your checks',
                body: 'It runs in a few seconds. With a read-only connection it also knows how large your tables are.',
                picture: (
                  <CodeBlock
                    filename=".github/workflows/check.yml"
                    code={'- uses: actions/checkout@v5\n- run: npx @example/drydock check --changed'}
                  />
                ),
              },
              {
                title: 'Read the answer in the pull request',
                body: 'The person who wrote the change sees it, with the safer version ready to copy.',
                picture: <PullRequestNote />,
              },
            ]}
          />
        </div>
        <div id="checks" className="bg-sunken">
          <FeatureIndex title="What it looks for" groups={content.checks} />
        </div>
        <div id="compared">
          <Comparison
            title="Against the ways you check today"
            columns={[content.name, 'A careful reviewer', 'Trying it on staging']}
            rows={[
              {
                label: 'When you find out',
                values: ['In the pull request', 'In the pull request', 'After merging'],
              },
              { label: 'Knows every lock mode', values: [true, 'On a good day', false] },
              {
                label: 'Sees the real table size',
                values: ['With a read-only connection', 'If they ask', 'Rarely the same data'],
              },
              { label: 'Knows why the change is needed', values: [false, true, false] },
              { label: 'Finds slow queries', values: [false, 'Sometimes', true] },
            ]}
            fair="It cannot tell why you want the change. Keep the reviewer."
          />
        </div>
        <ClosingAction
          title="Check the migration you are about to run"
          action={<Install size="lg" />}
          after="You get one command. It prints the locks for every file in your migrations folder and changes nothing."
          doubts={[
            {
              worry: 'Does it touch my database?',
              answer: 'Only if you give it a connection, and then it only reads table sizes.',
            },
            {
              worry: 'Does it send my schema anywhere?',
              answer: 'No. It has no account and makes no calls of its own.',
            },
            {
              worry: 'We are not on the latest Postgres',
              answer: 'Say which version you run. Lock rules are kept per version, from 12 on.',
            },
          ]}
        />
      </main>
      <SiteFooter links={content.links} note="Drydock is invented for this page." />
    </>
  )
}
