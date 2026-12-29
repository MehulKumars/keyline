import { themes } from '@tokens/themes'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button, buttonVariants } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { Kbd } from '@/components/ui/kbd'
import { cn } from '@/lib/cn'
import { Command } from '../code'
import { Footer } from '../footer'
import { Kiln } from '../home/kiln'
import { Wall } from '../home/wall'
import { toggleKeylines } from '../keylines'
import { addCommand, partByName, parts, shelves } from '../lib/catalog'
import { useTitle } from '../lib/hooks'
import { useThemeSpec } from '../lib/theme'
import { ThemeRow } from '../theme-row'

const count = parts.filter((p) => p.kind !== 'lib' && p.kind !== 'hook').length
const setupCommand = (id: string) =>
  `node keyline/packages/setup/dist/setup.mjs --theme ${id} --dir my-project`

/** Pages that look nothing like each other, each in the theme it was drawn for. */
const SHOWN = [
  'shop-page',
  'phone-screenshots',
  'game-page',
  'course-page',
  'landing-launch',
  'dashboard-page',
  'booking-page',
  'phone-onboarding',
  'landing-app',
]

function Section({
  title,
  children,
  className,
  id,
}: {
  title: string
  children: ReactNode
  className?: string
  id?: string
}) {
  return (
    <section
      id={id}
      className={cn(
        'mx-auto w-full max-w-6xl scroll-mt-24 px-4 [contain-intrinsic-size:auto_36rem] [content-visibility:auto] sm:px-6',
        className,
      )}
    >
      <h2 className="type-display max-w-[26ch] text-4xl">{title}</h2>
      {children}
    </section>
  )
}

function Pages() {
  return (
    <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-3">
      {SHOWN.map((name) => (
        <li key={name}>
          <Link to={`/parts/${name}`} className="group block rounded-lg outline-offset-4">
            <img
              src={`${import.meta.env.BASE_URL}pictures/${name}.webp`}
              alt=""
              width={960}
              height={600}
              loading="lazy"
              decoding="async"
              className="image-edge aspect-[8/5] w-full rounded-lg bg-muted object-cover object-top"
            />
            <span className="mt-2.5 block font-medium group-hover:text-brand-text">
              {partByName.get(name)?.title}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** One step of the setup: what it does on the left, what to paste on the right. */
function Step({ title, note, children }: { title: string; note: ReactNode; children: ReactNode }) {
  return (
    <li className="grid gap-x-8 gap-y-4 py-6 *:min-w-0 md:grid-cols-[17rem_1fr]">
      <div className="md:pt-1.5">
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 text-pretty text-muted-foreground text-sm">{note}</p>
      </div>
      <div className="grid gap-2 self-start *:min-w-0">{children}</div>
    </li>
  )
}

function Index() {
  return (
    <div className="mt-10 grid md:gap-10">
      {shelves.map((s) => (
        <div key={s.kind} className="grid gap-x-8 border-t py-3 md:grid-cols-[13rem_1fr] md:pt-4 md:pb-0">
          <h3 className="font-semibold">
            <Link
              to={`/parts#${s.kind}`}
              className="flex items-baseline gap-2 decoration-brand-line underline-offset-4 hover:text-brand-text hover:underline max-md:justify-between max-md:py-1"
            >
              {s.title}
              <span className="font-normal text-muted-foreground tabular-nums">{s.count}</span>
            </Link>
          </h3>
          {/* 320 names are worth a look on a desk. On a phone they are five screens of scrolling. */}
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-lg max-md:hidden">
            {s.groups.flatMap((g) =>
              g.parts.map((p) => (
                <li key={p.name}>
                  <Link
                    to={`/parts/${p.name}`}
                    className="decoration-brand-line underline-offset-4 hover:text-brand-text hover:underline"
                  >
                    {p.title}
                  </Link>
                </li>
              )),
            )}
          </ul>
        </div>
      ))}
    </div>
  )
}

const ASK = 'Make a booking page for my pottery studio with Keyline. Use the Folio theme.'

export default function Home() {
  useTitle('Keyline')
  const spec = useThemeSpec()
  return (
    <>
      <main id="main" className="pb-32">
        <div className="px-4 pt-10 sm:px-6 sm:pt-12">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div>
              <h1 className="type-display text-balance text-3xl sm:text-4xl">
                {count} finished React parts. Try them here
              </h1>
              <p className="mt-2 text-muted-foreground">
                Pick one of {themes.length} themes, and everything below changes with it.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/parts" className={buttonVariants()}>
                See every part
              </Link>
              <a href="#project" className={buttonVariants({ variant: 'outline' })}>
                Put it in a project
              </a>
            </div>
          </div>
          <div className="mt-8">
            <ThemeRow />
          </div>
        </div>
        <div className="mt-8">
          <Wall />
        </div>
        <p className="mt-8 text-center">
          <Link to="/parts" className={buttonVariants({ size: 'lg' })}>
            See all {count}
          </Link>
        </p>

        <Section title="Put together, they are an app" className="mt-32">
          <p className="mt-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 text-muted-foreground">
            <span className="max-w-[60ch]">
              A kiln, planned with fourteen of these parts. Move the temperature, or add a piece.
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleKeylines}
              className="-my-1 -ml-2.5 gap-1.5 font-normal text-muted-foreground sm:-mr-2.5 sm:ml-0"
            >
              <span className="pointer-coarse:hidden">
                Press <Kbd>K</Kbd> to see what lines up
              </span>
              <span className="hidden pointer-coarse:inline">See what lines up</span>
            </Button>
          </p>
          <div className="mt-12">
            <Kiln />
          </div>
        </Section>

        <Section title="Or a whole product" className="mt-32">
          <p className="mt-4 max-w-[60ch] text-muted-foreground">
            Baton is an issue tracker with a board, a roadmap, an inbox and more than forty shortcuts, and the
            website that goes with it. Every list, menu and chart in it is one of these parts, in a theme of
            its own.
          </p>
          <a
            href={`${import.meta.env.BASE_URL}baton/`}
            className="group mt-10 block rounded-xl outline-offset-4"
          >
            <img
              src={`${import.meta.env.BASE_URL}pictures/baton.webp`}
              alt="Baton: a list of issues grouped by status, each with a coloured line that shows who had it and for how long"
              width={1920}
              height={1080}
              loading="lazy"
              decoding="async"
              className="image-edge w-full rounded-xl bg-muted"
            />
            <span className="mt-3 block font-medium text-lg underline decoration-brand-line underline-offset-4 group-hover:decoration-current">
              Open Baton
            </span>
          </a>
        </Section>

        <Section title="Whole pages, ready to fill" className="mt-32">
          <Pages />
        </Section>

        <Section title="Everything there is" className="mt-32">
          <Index />
        </Section>

        <Section title="Say what you want built" className="mt-32">
          <div className="mt-10 grid gap-x-16 gap-y-12 *:min-w-0 lg:grid-cols-[1.25fr_1fr]">
            <ol className="grid gap-10 *:min-w-0">
              <li>
                <h3 className="font-semibold">Add Keyline to Claude Code, once</h3>
                <div className="mt-3 grid gap-2 *:min-w-0">
                  <Command>claude plugin marketplace add MehulKumars/keyline</Command>
                  <Command>claude plugin install keyline@keyline</Command>
                </div>
              </li>
              <li>
                <h3 className="font-semibold">Ask in your own words</h3>
                <div className="mt-3 flex items-start gap-3 rounded-2xl bg-brand-soft py-6 pr-4 pl-6">
                  <p className="flex-1 text-pretty text-2xl">{ASK}</p>
                  <CopyButton value={ASK} label="Copy the request" />
                </div>
              </li>
            </ol>
            <div>
              <h3 className="font-semibold">What Claude does then</h3>
              <ol className="mt-4 grid list-decimal gap-4 pl-5 marker:text-muted-foreground marker:tabular-nums">
                <li className="pl-2">Reads the list of parts and picks the ones that fit a booking page.</li>
                <li className="pl-2">Adds them to your project with the same commands you would use.</li>
                <li className="pl-2">Writes the page from them, following the design rules.</li>
                <li className="pl-2">Runs the checker, which finds raw colours and odd sizes.</li>
              </ol>
              <p className="mt-6 text-muted-foreground">Every file is yours to change afterwards.</p>
            </div>
          </div>
        </Section>

        <Section id="project" title="Put it in a project" className="mt-32">
          <ol className="mt-10 divide-y border-y">
            <Step title="Get Keyline" note="Once, next to your project.">
              <Command>git clone https://github.com/MehulKumars/keyline</Command>
            </Step>
            <Step
              title="Set up your project"
              note={`Adds the ${spec.title} theme and prints every file it touched. Works with Vite, Next, Astro and plain HTML.`}
            >
              <Command>{setupCommand(spec.id)}</Command>
            </Step>
            <Step title="Add the parts you need" note="The files are copied in and are yours to change.">
              <Command>{addCommand('button')}</Command>
              <Command>{addCommand('dashboard-page')}</Command>
            </Step>
          </ol>
          <p className="mt-6 text-muted-foreground">
            By hand, or with a project that already has a theme:{' '}
            <Go to="/guides/getting-started">Getting started</Go>.
          </p>
        </Section>
      </main>
      <Footer />
    </>
  )
}

function Go({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="text-brand-text underline decoration-brand-line underline-offset-4 hover:decoration-current"
    >
      {children}
    </Link>
  )
}
