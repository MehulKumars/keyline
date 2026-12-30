import { themes } from '@tokens/themes'
import { type ComponentType, lazy, type ReactNode, Suspense, useEffect } from 'react'
import { Link } from 'react-router'
import { InRegister } from '@/components/motion/in-register'
import { Button, buttonVariants } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { Kbd } from '@/components/ui/kbd'
import { Command } from '../code'
import { Footer } from '../footer'
import { ChapterHead } from '../home/chapter'
import { ChapterBar } from '../home/chapter-bar'
import Components from '../home/components'
import { Kiln } from '../home/kiln'
import { toggleKeylines } from '../keylines'
import { addCommand } from '../lib/catalog'
import { seen } from '../lib/chapters'
import { titleFor } from '../lib/head'
import { useTitle } from '../lib/hooks'
import { useThemeSpec } from '../lib/theme'
import { ThemeRow } from '../theme-row'

const setupCommand = (id: string) =>
  `node keyline/packages/setup/dist/setup.mjs --theme ${id} --dir my-project`

/** The first chapter comes with the page. The others follow as soon as the browser has a moment. */
const LATER: [string, () => Promise<{ default: ComponentType }>][] = [
  ['charts', () => import('../home/charts')],
  ['motion', () => import('../home/motion')],
  ['sections', () => import('../home/shelf')],
  ['pages', () => import('../home/shelf').then((m) => ({ default: m.Pages }))],
  ['drawings', () => import('../home/drawings')],
]
const chapters = LATER.map(([id, load]) => ({ id, load, Chapter: lazy(load) }))

/**
 * Chapters are only laid out when they come near the screen, so on the way down the page grows and the place
 * moves on. This goes there again until it stands still.
 */
function jumpTo(id: string) {
  let [still, frames] = [0, 0]
  const step = () => {
    const before = scrollY
    // Looked up every time, because the chapter takes the place of an empty box when it has loaded.
    document.getElementById(id)?.scrollIntoView()
    const ready = !document.querySelector('[data-loading]')
    still = ready && Math.abs(scrollY - before) < 2 ? still + 1 : 0
    if (still < 5 && ++frames < 240) requestAnimationFrame(step)
  }
  step()
}

/** Loads all chapters early, so that a jump finds them, and follows the address when it names one. */
function useChapters() {
  useEffect(() => {
    const follow = () => {
      if (location.hash) jumpTo(location.hash.slice(1))
    }
    Promise.all(chapters.map((c) => c.load())).then(follow)
    addEventListener('hashchange', follow)
    return () => removeEventListener('hashchange', follow)
  }, [])
}

/** What comes after the parts: things made of them, and how to get them. Looks like the chapters before it. */
function Section({
  id,
  title,
  line,
  children,
}: {
  id: string
  title: string
  line: ReactNode
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-25 [contain-intrinsic-size:auto_60rem] [content-visibility:auto]"
    >
      <ChapterHead id={id} title={title}>
        {line}
      </ChapterHead>
      <div className="px-4 sm:px-6">{children}</div>
    </section>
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

/** A new theme is a new pair of inks, so it is printed again. */
function Headline() {
  const { id } = useThemeSpec()
  return (
    <InRegister
      key={id}
      duration={750}
      as="h1"
      className="type-display block text-balance text-4xl sm:text-6xl"
    >
      {seen.length} finished React parts. Try them here
    </InRegister>
  )
}

function SetupStep() {
  const { id, title } = useThemeSpec()
  return (
    <Step
      title="Set up your project"
      note={`Adds the ${title} theme and prints every file it touched. Works with Vite, Next, Astro and plain HTML.`}
    >
      <Command>{setupCommand(id)}</Command>
    </Step>
  )
}

const ASK = 'Make a booking page for my pottery studio with Keyline. Use the Folio theme.'

/**
 * Nothing here may follow the theme or keep a state. The published page is brought to life chapter by chapter, and
 * a change up here before that is done makes the browser throw the rest away and draw it again.
 */
export default function Home() {
  useTitle(titleFor.home)
  useChapters()
  return (
    <>
      <main id="main" className="pb-32">
        <div className="px-4 pt-10 pb-8 sm:px-6 sm:pt-12">
          <Headline />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
            <p className="text-lg text-muted-foreground">
              Pick one of {themes.length} themes, and everything below changes with it.
            </p>
            <div className="flex flex-wrap gap-2">
              <a href="#project" className={buttonVariants()}>
                Put it in a project
              </a>
              <Link to="/parts" className={buttonVariants({ variant: 'outline' })}>
                Read the list
              </Link>
            </div>
          </div>
          <div className="mt-8">
            <ThemeRow />
          </div>
        </div>
        <ChapterBar />
        <div className="mt-16 grid gap-24 *:min-w-0">
          <Components />
          {chapters.map(({ id, Chapter }) => (
            <Suspense key={id} fallback={<div id={id} data-loading className="min-h-dvh scroll-mt-25" />}>
              <Chapter />
            </Suspense>
          ))}
        </div>

        <div className="mt-24 grid gap-24 *:min-w-0">
          <Section
            id="together"
            title="Together"
            line={
              <>
                <p>A kiln, planned with fourteen of these parts. Move the temperature, or add a piece.</p>
                <Button
                  variant="link"
                  onClick={toggleKeylines}
                  className="mt-1 h-auto font-normal text-base text-foreground"
                >
                  <span className="pointer-coarse:hidden">
                    Press <Kbd>K</Kbd> to see what lines up
                  </span>
                  <span className="hidden pointer-coarse:inline">See what lines up</span>
                </Button>
              </>
            }
          >
            <Kiln />
            <div className="mt-24 grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_22rem] lg:items-end">
              <a
                href={`${import.meta.env.BASE_URL}baton/`}
                aria-label="Open Baton"
                className="block rounded-xl outline-offset-4"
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
              </a>
              <div>
                <h3 className="type-display text-3xl">Baton, a whole product</h3>
                <p className="mt-3 text-pretty text-muted-foreground">
                  An issue tracker with a board, a roadmap, an inbox and more than forty shortcuts, and the
                  website that goes with it. Every list, menu and chart in it is one of these parts, in a
                  theme of its own.
                </p>
                <a
                  href={`${import.meta.env.BASE_URL}baton/`}
                  className={buttonVariants({ className: 'mt-6' })}
                >
                  Open Baton
                </a>
              </div>
            </div>
          </Section>

          <Section
            id="ai"
            title="With an AI"
            line={
              <p>
                It gets the parts, asks who the page is for, and then looks at what it made.{' '}
                <Go to="/guides/with-an-ai">How that works</Go>
              </p>
            }
          >
            <div className="grid gap-x-16 gap-y-12 *:min-w-0 lg:grid-cols-[1.25fr_1fr]">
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
                  <li className="pl-2">
                    Writes five lines: who is looking, what they came to do, what they must see first, the
                    controls they need, and the one thing that may be loud.
                  </li>
                  <li className="pl-2">Picks the parts that fit and adds them to your project.</li>
                  <li className="pl-2">Writes the page from them, with your words and your numbers.</li>
                  <li className="pl-2">
                    Opens it on a phone and a desk and measures it: what is cut off, covered, too pale, dead
                    or missing, and whether the totals add up.
                  </li>
                  <li className="pl-2">Fixes that, looks at the pictures, and goes round again.</li>
                </ol>
                <p className="mt-6 text-muted-foreground">Every file is yours to change afterwards.</p>
              </div>
            </div>
          </Section>

          <Section
            id="project"
            title="Use it"
            line={
              <p>
                Three steps. By hand, or with a project that already has a theme:{' '}
                <Go to="/guides/getting-started">Getting started</Go>.
              </p>
            }
          >
            <ol className="divide-y border-y">
              <Step title="Get Keyline" note="Once, next to your project.">
                <Command>git clone https://github.com/MehulKumars/keyline</Command>
              </Step>
              <SetupStep />
              <Step title="Add the parts you need" note="The files are copied in and are yours to change.">
                <Command>{addCommand('button')}</Command>
                <Command>{addCommand('dashboard-page')}</Command>
              </Step>
            </ol>
          </Section>
        </div>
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
