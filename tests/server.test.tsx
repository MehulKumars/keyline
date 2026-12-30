// @vitest-environment node
// @ts-expect-error it comes without types, and this is all we need of it
import { JSDOM } from 'jsdom'
import type { ComponentType, ReactElement } from 'react'
import type * as Client from 'react-dom/client'
import { prerenderToNodeStream } from 'react-dom/static'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

/**
 * Next, Astro and our own site draw a page on a server first, and the browser takes it over. That only works when
 * the first drawing is the same in both places. So every demo is drawn here without a browser, in London, and then
 * opened in Los Angeles forty days later, the way a page that was published once is read by everybody else.
 */

const files = import.meta.glob<Record<string, ComponentType>>('../registry/demos/*.tsx')
/** Every demo by name. Read twice, because a browser runs the files itself: with its own clock and its own zone. */
async function load() {
  const list = await Promise.all(
    Object.entries(files).map(async ([path, file]) =>
      Object.entries(await file()).map(
        ([name, Demo]) => [`${path.split('/').pop()?.replace('.tsx', '')} ${name}`, Demo] as const,
      ),
    ),
  )
  return new Map(list.flat())
}

/** The parts that say what is today, how long ago something was or how much time is left. */
const parts = async () => ({
  ...(await import('../registry/components/ui/calendar')),
  ...(await import('../registry/components/ui/version-history')),
  ...(await import('../registry/components/blocks/agenda')),
  ...(await import('../registry/components/blocks/api-keys')),
  ...(await import('../registry/components/blocks/comment-thread')),
  ...(await import('../registry/components/blocks/invite-accept')),
  ...(await import('../registry/components/blocks/month-view')),
  ...(await import('../registry/components/blocks/roadmap')),
  ...(await import('../registry/components/blocks/usage')),
  ...(await import('../registry/components/blocks/week-view')),
})
type Parts = Awaited<ReturnType<typeof parts>>

class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}

vi.useFakeTimers({ toFake: ['Date'] })
const PUBLISHED = new Date('2027-03-10T03:30:00Z')
const READ = new Date('2027-04-19T21:10:00Z')
vi.setSystemTime(PUBLISHED)
process.env.TZ = 'Europe/London'
const onServer = await load()
const serverParts = await parts()
let inBrowser: typeof onServer
let browserParts: Parts
const drawn = new Map<string, string>()
const failed = new Map<string, unknown>()
let client: typeof Client
let act: (work: () => Promise<void>) => Promise<void>

const day = 86_400_000
/** Counted from the moment the page is read. */
const at = (days: number, hours = 0) => new Date(+READ + days * day + hours * 3_600_000)
const iso = (d: Date) => d.toISOString()
const nothing = async () => {}
/**
 * The demos say which day it is, so that their pictures never change. Real pages leave that to the part.
 * The last thing is what only the reader's own clock can tell.
 */
const untold: [string, (parts: Parts) => ReactElement, today: RegExp][] = [
  ['Calendar', ({ Calendar }) => <Calendar />, /April 2027/],
  [
    'MonthView',
    ({ MonthView }) => (
      <MonthView
        month={new Date(2027, 3, 1)}
        onMonthChange={() => {}}
        events={[{ id: 'a', title: 'Kiln', start: at(0), end: at(0, 2) }]}
      />
    ),
    /Kiln/,
  ],
  [
    'WeekView',
    ({ WeekView }) => (
      <WeekView
        week={new Date(2027, 3, 19)}
        onWeekChange={() => {}}
        events={[{ id: 'a', title: 'Kiln', start: at(0), end: at(0, 2) }]}
      />
    ),
    /Kiln/,
  ],
  [
    'Agenda',
    ({ Agenda }) => <Agenda events={[{ id: 'a', title: 'Kiln', start: at(0, 1), end: at(0, 2) }]} />,
    /Monday,? 19 April.*Kiln/,
  ],
  [
    'Roadmap',
    ({ Roadmap }) => (
      <Roadmap
        label="Plan"
        sections={[{ id: 's', rows: [{ id: 'a', name: 'Kiln', start: at(-10), end: at(10) }] }]}
      />
    ),
    /Apr 19|19 Apr/,
  ],
  [
    'Usage',
    ({ Usage }) => (
      <Usage
        plan="Studio"
        from={at(-20)}
        reset={at(10)}
        items={[{ id: 'a', label: 'Firings', used: 10, limit: 100, atLimit: 'It waits.' }]}
      />
    ),
    /in 10 days/,
  ],
  [
    'VersionHistory',
    ({ VersionHistory }) => (
      <VersionHistory versions={[{ id: 'a', at: at(0, -1), author: 'Ida', text: 'One' }]} />
    ),
    /Today.*13:10/,
  ],
  [
    'CommentThread',
    ({ CommentThread }) => (
      <CommentThread
        about="Glaze"
        onReply={nothing}
        comments={[{ id: 'a', author: { name: 'Ida' }, body: 'Too thin', at: at(0, -3) }]}
      />
    ),
    /3 h/,
  ],
  [
    'ApiKeys',
    ({ ApiKeys }) => (
      <ApiKeys
        scopes={[{ value: 'read', label: 'Read', about: 'Sees the orders' }]}
        onCreate={async () => ''}
        onRevoke={nothing}
        keys={[
          { id: 'a', name: 'Till', hint: 'k_1', scopes: ['read'], created: iso(at(-9)), expires: iso(at(3)) },
        ]}
      />
    ),
    /Ends in 3 days/,
  ],
  [
    'InviteAccept',
    ({ InviteAccept }) => (
      <InviteAccept
        invite={{ place: 'Kiln Street', from: 'Ida', role: 'Member', email: 'a@b.co', expires: iso(at(-1)) }}
        onAccept={async () => undefined}
        onDecline={nothing}
        onSignIn={() => {}}
        onAskAgain={nothing}
      />
    ),
    /has run out/,
  ],
]

beforeAll(async () => {
  const draw = async (name: string, part: ReactElement) => {
    const onError = (fault: unknown) => {
      failed.set(name, fault)
    }
    try {
      const { prelude } = await prerenderToNodeStream(part, { onError })
      let html = ''
      for await (const bit of prelude) html += bit
      drawn.set(name, html)
    } catch (fault) {
      onError(fault)
    }
  }
  for (const [name, Demo] of onServer) await draw(name, <Demo />)
  for (const [name, make] of untold) await draw(name, make(serverParts))

  const { window } = new JSDOM('<!doctype html><body></body>', {
    pretendToBeVisual: true,
    url: 'https://example.com/',
  })
  const calm = (media: string) => ({ matches: false, media, addEventListener() {}, removeEventListener() {} })
  Object.assign(window, { ResizeObserver: Observer, IntersectionObserver: Observer, matchMedia: calm })
  window.Element.prototype.scrollIntoView = () => {}
  window.Element.prototype.getAnimations = () => []
  window.HTMLCanvasElement.prototype.getContext = (() => null) as never
  // Browsers start a video without sound when the page says so. jsdom forgets.
  Object.defineProperty(window.HTMLMediaElement.prototype, 'muted', {
    configurable: true,
    get(this: Element) {
      return this.hasAttribute('muted')
    },
    set() {},
  })
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  for (const key of Object.getOwnPropertyNames(window))
    if (!(key in globalThis))
      Object.defineProperty(globalThis, key, { configurable: true, get: () => Reflect.get(window, key) })
  vi.setSystemTime(READ)
  process.env.TZ = 'America/Los_Angeles'
  vi.resetModules()
  inBrowser = await load()
  browserParts = await parts()
  client = await import('react-dom/client')
  act = (await import('react')).act as typeof act
}, 120_000)

afterAll(() => {
  vi.useRealTimers()
})

/** Draws a part here and lets the browser take it over. Says what the browser found to be different. */
async function open(html: string, part: ReactElement, look?: (box: HTMLElement) => void) {
  const box = document.createElement('div')
  box.innerHTML = html
  document.body.append(box)
  const said: string[] = []
  const errors = vi.spyOn(console, 'error').mockImplementation((...args) => {
    const text = args.map(String).join(' ')
    if (/hydrat/i.test(text)) said.push(text)
  })
  let root: Client.Root | undefined
  await act(async () => {
    root = client.hydrateRoot(box, part, {
      onRecoverableError: (fault) => {
        said.push(String((fault as Error).message))
      },
    })
  })
  look?.(box)
  await act(async () => root?.unmount())
  errors.mockRestore()
  box.remove()
  return said
}

describe('drawn on a server, opened in a browser', () => {
  it.each([...onServer.keys()])('%s', async (name) => {
    expect(failed.get(name)).toBeUndefined()
    const Demo = inBrowser.get(name) as ComponentType
    expect(await open(drawn.get(name) as string, <Demo />)).toEqual([])
  })
})

describe('without being told what day it is', () => {
  it.each(untold)('%s', async (name, make, today) => {
    expect(failed.get(name)).toBeUndefined()
    const html = drawn.get(name) as string
    let text = ''
    const said = await open(html, make(browserParts), (box) => {
      text = box.textContent ?? ''
    })
    expect(said).toEqual([])
    expect(text).toMatch(today)
    // It knew nothing of this before.
    expect(new JSDOM(html).window.document.body.textContent).not.toMatch(today)
  })
})
