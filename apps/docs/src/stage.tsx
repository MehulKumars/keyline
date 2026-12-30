import { ArrowsOutSimpleIcon, CodeIcon } from '@phosphor-icons/react'
import { themes } from '@tokens/themes'
import { Component, type ReactNode, use, useCallback, useEffect, useRef, useState } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { Code } from './code'
import { drawnFor, type Part } from './lib/catalog'
import { cutDemo, loadDemos, loadSource } from './lib/sources'
import { dress, type Look, useLook } from './lib/theme'

export type View = 'full' | 'phone' | 'themes'

/** One broken demo must not take the page with it. */
class Guard extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    if (!this.state.error) return this.props.children
    return <p className="p-8 text-destructive-text text-sm">This demo stopped: {this.state.error.message}</p>
  }
}

const frameUrl = (part: string, demo: string, look: Look) =>
  `${import.meta.env.BASE_URL}bench/${part}?${new URLSearchParams({ theme: look.theme, mode: look.mode, demo, full: '' })}`

/** Sections made for the inside of an app leave the room around them to the app. Here there is none. */
const touches = (root: Element) =>
  [...root.querySelectorAll('h2, h3, p, li')].some((el) => {
    const { left, top, width, height } = el.getBoundingClientRect()
    const seen = width > 1 && height > 1 && el.childNodes[0]?.nodeType === Node.TEXT_NODE
    // A bar has its words near the top on purpose. A heading there has only lost its room.
    return seen && ((left >= 0 && left < 2) || (top < 6 && /^H/.test(el.tagName)))
  })

/**
 * A demo in its own window, so screen-size rules see the real width.
 * The frame follows the theme without reloading, and grows to its content up to `max`.
 */
export function Frame({
  part,
  demo,
  look,
  width,
  height,
  max = 1600,
  pad,
  title,
}: {
  part: string
  demo: string
  look: Look
  /** Width the demo thinks it has. The frame is scaled down when there is less room. */
  width?: number
  height?: number
  max?: number
  /** Room around small parts, which have none of their own. */
  pad?: boolean
  title: string
}) {
  const [first] = useState(() => frameUrl(part, demo, look))
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [tall, setTall] = useState(height ?? 320)
  const [scale, setScale] = useState(1)
  // An empty frame is white whatever the page is, so it stays out of sight until it has something to show.
  const [ready, setReady] = useState(false)

  const sync = useCallback(() => {
    const doc = frame.current?.contentDocument
    if (doc) dress(doc.documentElement, look)
  }, [look])
  useEffect(sync, [sync])

  useEffect(() => {
    if (!width || !box.current) return
    const watch = new ResizeObserver(([e]) => e && setScale(Math.min(1, e.contentRect.width / width)))
    watch.observe(box.current)
    return () => watch.disconnect()
  }, [width])

  const watcher = useRef<ResizeObserver>(null)
  useEffect(() => {
    // On a published page the frame can be done before this runs, and nobody would hear it.
    const doc = frame.current?.contentDocument
    if (doc?.readyState === 'complete' && doc.URL !== 'about:blank') onLoad()
    return () => watcher.current?.disconnect()
  }, [])
  const onLoad = () => {
    sync()
    setReady(true)
    const doc = frame.current?.contentDocument
    if (!doc || height) return
    const root = doc.getElementById('root')
    if (!root) return
    if (pad) doc.body.style.padding = '1.5rem'
    const measure = () => {
      // As wide as the column of this page, so the section begins under its title.
      if (!pad && !doc.body.style.padding && touches(root))
        doc.body.style.padding = '1.5rem max(1rem, calc((100% - 72rem) / 2 + 1.5rem))'
      const content = Math.ceil(root.getBoundingClientRect().height) + (doc.body.style.padding ? 48 : 0)
      // Small parts get spare room, so their menus and popovers can open inside the frame.
      setTall(pad ? Math.max(360, content) : Math.min(max, content))
    }
    watcher.current?.disconnect()
    // Must be the frame's own observer: one from this window never reports on another document.
    const Observer = (doc.defaultView as typeof window).ResizeObserver
    watcher.current = new Observer(measure)
    watcher.current.observe(root)
    measure()
  }

  return (
    <div ref={box} className="overflow-hidden" style={{ height: tall * scale }}>
      <iframe
        ref={frame}
        src={first}
        title={title}
        loading="lazy"
        onLoad={onLoad}
        className={cn(
          'block origin-top-left border-0 transition-opacity duration-quick',
          !ready && 'opacity-0',
        )}
        style={{ width: width ?? '100%', height: tall, scale: scale === 1 ? undefined : String(scale) }}
      />
    </div>
  )
}

/**
 * Popups render at the end of <body>, outside the tile that opened them. This hands the
 * tile's theme to each new popup, so a menu opened in the Lino tile is a Lino menu.
 */
function useThemedPopups(on: boolean) {
  const from = useRef<string>(null)
  useEffect(() => {
    if (!on) return
    const note = (e: Event) => {
      const tile = (e.target as Element).closest?.<HTMLElement>('[data-tile]')
      if (tile) from.current = tile.dataset.theme ?? null
    }
    const watch = new MutationObserver((changes) => {
      for (const { addedNodes } of changes)
        for (const n of addedNodes)
          if (from.current && n instanceof HTMLElement && !n.closest('#root')) {
            n.dataset.theme = from.current
            n.classList.add('font-sans', 'text-base', 'text-foreground')
          }
    })
    watch.observe(document.body, { childList: true })
    const events = ['pointerover', 'focusin'] as const
    for (const e of events) document.addEventListener(e, note, true)
    return () => {
      watch.disconnect()
      for (const e of events) document.removeEventListener(e, note, true)
    }
  }, [on])
}

/** `PricingTable` reads as "Pricing table". */
export const demoTitle = (name: string) =>
  name.replace(/([a-z\d])([A-Z])/g, '$1 $2').replace(/\s\S+/g, (w) => w.toLowerCase())

export function Stage({ part, demo, view }: { part: Part; demo: string; view: View }) {
  const page = useLook()
  const drawn = drawnFor(part, demo)
  const [own, setOwn] = useState(true)
  const look = drawn && own ? (drawn as Look) : page
  const other = drawn && (own ? page : drawn)
  const mod = use(loadDemos(part.name))
  const { note, code } = cutDemo(use(loadSource(part.demo ?? '')), demo)
  const [showCode, setShowCode] = useState(false)
  useThemedPopups(view === 'themes')
  const Demo = mod[demo]
  if (!Demo) return null
  const section = part.kind === 'block' || part.kind === 'page'
  // The stage of a section runs from edge to edge. Its title keeps to the column of the page.
  const inset = 'mx-auto w-full max-w-6xl px-4 sm:px-6'
  const title = `${part.title}: ${demoTitle(demo)}`
  const tall = part.kind === 'page' ? 860 : undefined

  return (
    <figure className="min-w-0">
      <figcaption
        className={cn(
          'flex min-h-control-md flex-wrap items-center gap-x-1 pb-2 sm:flex-nowrap',
          section && inset,
        )}
      >
        <h2 className="font-semibold max-sm:mr-auto sm:shrink-0">{demoTitle(demo)}</h2>
        <p className="ml-3 min-w-0 flex-1 truncate text-muted-foreground text-sm max-sm:hidden" title={note}>
          {note}
        </p>
        {/* On a phone they go under the title together when there is no room beside it. */}
        <div className="flex shrink-0 items-center gap-1 max-sm:-mx-2.5">
          {other && view !== 'themes' && (drawn.theme !== page.theme || drawn.mode !== page.mode) && (
            <Button variant="ghost" size="sm" onClick={() => setOwn(!own)}>
              Show in {themes.find((t) => t.id === other.theme)?.title}
              {other.mode === 'dark' ? ' dark' : ''}
            </Button>
          )}
          {section && (
            <a
              href={frameUrl(part.name, demo, look)}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              <ArrowsOutSimpleIcon weight="bold" /> Open alone
            </a>
          )}
          <Button
            variant={showCode ? 'secondary' : 'ghost'}
            size="sm"
            aria-expanded={showCode}
            onClick={() => setShowCode(!showCode)}
          >
            <CodeIcon weight="bold" /> Code
          </Button>
        </div>
      </figcaption>

      <Guard key={view}>
        {view === 'full' &&
          (section ? (
            <div className="border-y">
              <Frame part={part.name} demo={demo} look={look} height={tall} title={title} />
            </div>
          ) : (
            <div className="flex min-h-40 items-center overflow-hidden rounded-xl border p-5 sm:p-10">
              <div className="w-full min-w-0">
                <Demo />
              </div>
            </div>
          ))}

        {view === 'phone' && (
          <div className={cn('flex justify-center bg-sunken py-6 sm:py-10', !section && 'rounded-xl')}>
            <div className="w-[390px] max-w-full overflow-hidden rounded-xl bg-background shadow-[0_0_0_1px_var(--border-strong)]">
              <Frame
                part={part.name}
                demo={demo}
                look={look}
                height={part.kind === 'page' ? 780 : undefined}
                pad={!section}
                title={`${title} at phone width`}
              />
            </div>
          </div>
        )}

        {view === 'themes' && (
          <div
            className={cn(
              'grid gap-px overflow-hidden border bg-border xl:grid-cols-2',
              !section && 'rounded-xl',
            )}
          >
            {themes.map((t) => (
              <div
                key={t.id}
                data-tile
                data-theme={t.id}
                className="flex min-w-0 flex-col bg-background font-sans text-base text-foreground"
              >
                <p className="px-5 pt-4 text-muted-foreground text-sm">{t.title}</p>
                {section ? (
                  <div className="pt-4">
                    <Frame
                      part={part.name}
                      demo={demo}
                      look={{ theme: t.id, mode: look.mode }}
                      width={1280}
                      height={part.kind === 'page' ? 820 : undefined}
                      max={1100}
                      title={`${title} in ${t.title}`}
                    />
                  </div>
                ) : (
                  <div className="flex flex-1 items-center overflow-hidden p-5 sm:p-8">
                    <div className="w-full min-w-0">
                      <Demo />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Guard>

      {showCode && (
        <div className={cn('mt-3', section && inset)}>
          <Code code={code} />
        </div>
      )}
    </figure>
  )
}
