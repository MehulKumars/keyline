import { themes } from '@tokens/themes'
import { type ReactNode, useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { Kbd } from '@/components/ui/kbd'
import { cn } from '@/lib/cn'
import { Code, Command } from '../code'
import { Footer } from '../footer'
import { Kiln } from '../home/kiln'
import { showForAMoment, toggleKeylines } from '../keylines'
import { parts, shelves } from '../lib/catalog'
import { useNear, useTitle } from '../lib/hooks'
import { setLook, useLook, useThemeSpec } from '../lib/theme'
import { ThemeRow } from '../theme-row'

const count = parts.filter((p) => p.kind !== 'lib' && p.kind !== 'hook').length
const themeCommand = (id: string) => `npx shadcn@latest add MehulKumars/keyline/theme-${id}`

/** The guides show once when the page opens, and again when a theme moves every edge. */
function useOpeningMoment() {
  const { theme } = useLook()
  const opened = useRef(false)
  // The theme is listed because a new one is the reason to run.
  useEffect(() => {
    let stop = () => {}
    let live = true
    const wait = opened.current ? 60 : 500
    const stay = opened.current ? 1600 : 2800
    const timer = window.setTimeout(() => {
      document.fonts.ready.then(() => {
        if (live) stop = showForAMoment(stay)
        opened.current = true
      })
    }, wait)
    return () => {
      live = false
      clearTimeout(timer)
      stop()
    }
  }, [theme])
}

function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        'mx-auto w-full max-w-6xl px-4 [contain-intrinsic-size:auto_36rem] [content-visibility:auto] sm:px-6',
        className,
      )}
    >
      <h2 className="type-display max-w-[26ch] text-4xl">{title}</h2>
      {children}
    </section>
  )
}

function ThemeList() {
  const { theme } = useLook()
  const box = useRef<HTMLUListElement>(null)
  // Each name is set in its own typeface. Six of them are only worth loading when they are seen.
  const near = useNear(box)
  return (
    <ul ref={box} className="mt-10 divide-y border-y">
      {themes.map((t) => (
        <li
          key={t.id}
          className="grid items-center gap-x-8 gap-y-1 py-5 sm:grid-cols-[1fr_auto] md:grid-cols-[13rem_1fr_auto]"
        >
          <h3
            data-theme={near ? t.id : undefined}
            className="type-display text-foreground! text-2xl md:row-span-2 md:self-start [[data-theme=nightshift]&]:text-3xl"
          >
            {t.title}
          </h3>
          <p className="max-w-[60ch] sm:col-start-1 md:col-start-2">{t.goodFor}</p>
          <p className="max-w-[60ch] text-muted-foreground text-sm sm:col-start-1 md:col-start-2">
            Not for: {t.notFor.charAt(0).toLowerCase() + t.notFor.slice(1)}
          </p>
          <Button
            variant={theme === t.id ? 'soft' : 'outline'}
            aria-pressed={theme === t.id}
            onClick={() => setLook({ theme: t.id })}
            className="justify-self-start max-sm:mt-3 sm:col-start-2 sm:row-span-2 sm:row-start-1 md:col-start-3"
          >
            {theme === t.id ? 'On this page' : `Use ${t.title}`}
          </Button>
        </li>
      ))}
    </ul>
  )
}

function Index() {
  return (
    <div className="mt-10 grid gap-10">
      {shelves.map((s) => (
        <div key={s.kind} className="grid gap-x-8 gap-y-2 border-t pt-4 md:grid-cols-[13rem_1fr]">
          <h3 className="flex items-baseline gap-2 font-semibold">
            {s.title}
            <span className="font-normal text-muted-foreground tabular-nums">{s.count}</span>
          </h3>
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-lg">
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

const ASK =
  'Make a booking page for my pottery studio with Keyline (github.com/MehulKumars/keyline). Use the Folio theme.'

const USE = `import { Button } from '@/components/ui/button'

export function SaveBar() {
  return <Button>Save changes</Button>
}`

export default function Home() {
  useTitle('Keyline')
  useOpeningMoment()
  const spec = useThemeSpec()
  return (
    <>
      <main id="main" className="pb-32">
        <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <h1 className="type-display max-w-[22ch] text-3xl">
              {count} finished React parts in {themes.length} themes, for you or Claude to build with
            </h1>
            <Command>{themeCommand(spec.id)}</Command>
          </div>
          <div className="mt-10">
            <ThemeRow />
          </div>
          <p className="mt-5 flex flex-wrap justify-between gap-x-8 gap-y-2 text-muted-foreground text-sm">
            <span>{spec.look}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleKeylines}
              className="-my-1 -ml-2.5 gap-1.5 font-normal text-muted-foreground sm:-mr-2.5 sm:ml-0"
            >
              Press <Kbd>K</Kbd> to see what lines up
            </Button>
          </p>
          <div className="mt-14">
            <Kiln />
          </div>
        </div>

        <Section title="Pick a theme by where it will be used" className="mt-32">
          <ThemeList />
          <p className="mt-6 text-muted-foreground">
            See each one as a <Go to="/themes">whole screen</Go>, or <Go to="/editor">make your own</Go>.
          </p>
        </Section>

        <Section title="What is inside" className="mt-28">
          <Index />
        </Section>

        <Section title="Say what you want built" className="mt-32">
          <div className="mt-10 grid gap-x-16 gap-y-10 lg:grid-cols-[1.1fr_1fr]">
            <div className="flex items-start gap-3 self-start rounded-2xl bg-brand-soft py-6 pr-4 pl-6">
              <p className="flex-1 text-xl">{ASK}</p>
              <CopyButton value={ASK} label="Copy the request" />
            </div>
            <ol className="grid list-decimal gap-4 pl-5 marker:text-muted-foreground marker:tabular-nums">
              <li className="pl-2">
                Claude reads the list of parts and picks the ones that fit a booking page.
              </li>
              <li className="pl-2">It adds them to your project with the same commands you would use.</li>
              <li className="pl-2">It writes the page from them, following the design rules.</li>
              <li className="pl-2">You change what you like. Every file is yours.</li>
            </ol>
          </div>
        </Section>

        <Section title="Put it in a project" className="mt-32">
          <div className="mt-10 grid gap-x-16 gap-y-10 lg:grid-cols-[1.1fr_1fr]">
            <ol className="grid gap-8 *:min-w-0">
              <li>
                <p className="font-semibold">Start from React with Tailwind 4</p>
                <Command className="mt-3">npx shadcn@latest init</Command>
              </li>
              <li>
                <p className="font-semibold">Add a theme</p>
                <Command className="mt-3">{themeCommand(spec.id)}</Command>
              </li>
              <li>
                <p className="font-semibold">Add the parts you need</p>
                <Command className="mt-3">npx shadcn@latest add MehulKumars/keyline/button</Command>
              </li>
            </ol>
            <div className="min-w-0">
              <p className="font-semibold">Use them like your own files</p>
              <Code code={USE} name="save-bar.tsx" className="mt-3" />
              <p className="mt-5 text-muted-foreground">
                More in <Go to="/guides/getting-started">Getting started</Go>.
              </p>
            </div>
          </div>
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
