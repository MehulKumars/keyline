import { Fragment, Suspense, use, useState } from 'react'
import { Link, useParams } from 'react-router'
import { cn } from '@/lib/cn'
import { Command, CopyPrompt, LongCode } from '../code'
import {
  addCommand,
  loadCatalog,
  type Part,
  partByName,
  parts,
  promptFor,
  propsOf,
  repoUrl,
} from '../lib/catalog'
import { titleFor } from '../lib/head'
import { useTitle } from '../lib/hooks'
import { loadSource } from '../lib/sources'
import { PartsColumn } from '../parts-index'
import { Segmented } from '../segmented'
import { Stage, type View } from '../stage'
import NotFound from './not-found'

const VIEWS = [
  ['full', 'Full width'],
  ['phone', 'Phone', 'max-sm:hidden'],
  ['themes', 'All themes'],
] as const

const byTitle = new Map(parts.map((p) => [p.title.toLowerCase(), p]))
const titles = new RegExp(
  `\\b(${[...byTitle.keys()].sort((a, b) => b.length - a.length).join('|')})\\b`,
  'gi',
)

/** "use Alert dialog" becomes a link when there is a part with that name. */
function Linked({ text, self }: { text: string; self: string }) {
  const cut = text.search(/\buse /i)
  if (cut < 0) return text
  const tail = text.slice(cut).split(titles)
  return (
    <>
      {text.slice(0, cut)}
      {tail.map((bit, i) => {
        const part = byTitle.get(bit.toLowerCase())
        // Only names written as names count, so "use a link" stays text.
        return part && part.name !== self && /^[A-Z]/.test(bit) ? (
          <Link
            key={i}
            to={`/parts/${part.name}`}
            className="text-brand-text underline decoration-brand-line underline-offset-4 hover:decoration-current"
          >
            {bit}
          </Link>
        ) : (
          <Fragment key={i}>{bit}</Fragment>
        )
      })}
    </>
  )
}

function Advice({ title, lines, self }: { title: string; lines: string[]; self: string }) {
  return (
    <section>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-3 grid gap-2.5 text-muted-foreground">
        {lines.map((l) => (
          <li key={l} className="max-w-[60ch]">
            <Linked text={l} self={self} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Row({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-6">
      <dt className="text-muted-foreground">{name}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  )
}

/** What can be set, for each component. Types that say something get a line of their own. */
function Props({ part }: { part: Part }) {
  return (
    <ul className="grid gap-4">
      {propsOf(part).map(({ of, props }) => {
        const plain = props.filter((p) => !p.type)
        return (
          <li key={of} className="grid gap-1.5 font-mono">
            <span>{of}</span>
            {props
              .filter((p) => p.type)
              .map((p) => (
                <span key={p.name} className="wrap-anywhere text-pretty pl-4 -indent-4">
                  <span className="text-brand-text">{p.name}</span>{' '}
                  <span className="text-muted-foreground">{p.type}</span>
                </span>
              ))}
            {plain.length > 0 && (
              <span className="flex flex-wrap gap-x-4 gap-y-1 text-brand-text">
                {plain.map((p) => (
                  <span key={p.name}>{p.name}</span>
                ))}
              </span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function Sources({ part }: { part: Part }) {
  const files = [part.source, ...(part.files ?? []).map((f) => `registry/${f}`)]
  return files.map((path) => <LongCode key={path} code={use(loadSource(path))} name={path} />)
}

function Sheet({ name }: { name: string }) {
  const part = use(loadCatalog()).find((p) => p.name === name)
  const [view, setView] = useState<View>('full')
  if (!part) return null
  const wide = part.kind === 'block' || part.kind === 'page'
  const inset = wide ? 'mx-auto w-full max-w-6xl px-4 sm:px-6' : ''

  return (
    <article className={cn('min-w-0 pb-28', !wide && 'mx-auto w-full max-w-5xl px-4 sm:px-8')}>
      <header className={cn('pt-10 sm:pt-14', inset)}>
        <h1 className="type-display text-4xl">{part.title}</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-muted-foreground">{part.summary}</p>
        <div className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Command>{addCommand(part.name)}</Command>
            <CopyPrompt>{promptFor(part)}</CopyPrompt>
          </div>
          {part.demos.length > 0 && (
            <Segmented label="Show the demos in" value={view} onChange={setView} options={VIEWS} />
          )}
        </div>
      </header>

      {part.demos.length > 0 && (
        <div className="mt-10 grid gap-12">
          <Suspense fallback={<div className="min-h-96" />}>
            {part.demos.map((d) => (
              <Stage key={d} part={part} demo={d} view={view} />
            ))}
          </Suspense>
        </div>
      )}

      <div className={inset}>
        <div className="mt-20 grid gap-x-12 gap-y-10 md:grid-cols-2">
          <Advice title="Use it when" lines={part.useWhen} self={part.name} />
          <Advice title="Use something else when" lines={part.avoidWhen} self={part.name} />
          {part.rules && part.rules.length > 0 && (
            <Advice title="Rules" lines={part.rules} self={part.name} />
          )}
        </div>

        <h2 className="mt-20 font-semibold">In the box</h2>
        <dl className="mt-3 divide-y border-y text-sm">
          <Row name="You import">
            <code className="font-mono">
              {[...part.exports]
                .sort((a, b) => Number(/^[a-z]/.test(a)) - Number(/^[a-z]/.test(b)))
                .join(', ')}
            </code>
          </Row>
          {part.props && (
            <Row name="You can set">
              <Props part={part} />
            </Row>
          )}
          {part.needs.length > 0 && (
            <Row name="Comes with">
              <span className="flex flex-wrap gap-x-4 gap-y-1">
                {part.needs.map((n) => (
                  <Link
                    key={n}
                    to={`/parts/${n}`}
                    className="text-brand-text underline decoration-brand-line underline-offset-4 hover:decoration-current"
                  >
                    {partByName.get(n)?.title ?? n}
                  </Link>
                ))}
              </span>
            </Row>
          )}
          {part.packages.length > 0 && (
            <Row name="Packages">
              <code className="font-mono">{part.packages.join(', ')}</code>
            </Row>
          )}
          <Row name="File">
            <a
              href={repoUrl(part.source)}
              className="break-all font-mono text-brand-text underline decoration-brand-line underline-offset-4 hover:decoration-current"
            >
              {part.source}
            </a>
          </Row>
          <Row name="As plain text">
            <a
              href={`${import.meta.env.BASE_URL}parts/${part.name}.md`}
              className="break-all font-mono text-brand-text underline decoration-brand-line underline-offset-4 hover:decoration-current"
            >
              parts/{part.name}.md
            </a>
          </Row>
        </dl>

        <h2 className="mt-20 font-semibold">Source</h2>
        <div className="mt-4 grid gap-4 *:min-w-0">
          <Suspense fallback={<div className="min-h-96 rounded-xl bg-muted" />}>
            <Sources part={part} />
          </Suspense>
        </div>
      </div>
    </article>
  )
}

export default function PartPage() {
  const { name = '' } = useParams()
  const line = partByName.get(name)
  useTitle(line ? titleFor.part(line) : titleFor.missing)
  if (!line) return <NotFound what="part" />
  const wide = line.kind === 'block' || line.kind === 'page'
  return (
    <div className={wide ? undefined : 'lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]'}>
      {!wide && <PartsColumn />}
      <main id="main" className="min-w-0">
        <Suspense fallback={<div className="min-h-dvh" />}>
          <Sheet key={name} name={name} />
        </Suspense>
      </main>
    </div>
  )
}
