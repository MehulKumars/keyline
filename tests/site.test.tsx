import { existsSync, readFileSync } from 'node:fs'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { themes } from '@tokens/themes'
import { BrowserRouter, NavLink, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Part, promptFor } from '../apps/docs/src/lib/catalog'
import { chapters, seen } from '../apps/docs/src/lib/chapters'
import Home from '../apps/docs/src/pages/home'
import PartsPage from '../apps/docs/src/pages/parts'
import catalog from '../catalog.json'

class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', Observer)
vi.stubGlobal('IntersectionObserver', Observer)
vi.stubGlobal('scrollTo', () => {})
Element.prototype.scrollIntoView = () => {}

const title = () => screen.getByRole('heading', { level: 1 }).textContent
const field = () =>
  screen.getAllByRole<HTMLInputElement>('textbox', { name: 'Find a part' })[0] as HTMLInputElement

function open(address: string) {
  history.replaceState(null, '', address)
  render(
    <BrowserRouter>
      <NavLink to="/parts">All of them</NavLink>
      <Routes>
        <Route path="/parts" element={<PartsPage />} />
      </Routes>
    </BrowserRouter>,
  )
}

describe('the search on the parts page', () => {
  beforeEach(() => history.replaceState(null, '', '/'))

  it('finds the search in the address again', () => {
    open('/parts?q=sign+in')
    expect(field().value).toBe('sign in')
    expect(title()).toMatch(/^\d+ of \d+ parts$/)
  })

  it('writes the search to the address', async () => {
    open('/parts')
    await userEvent.type(field(), 'date')
    expect(location.search).toBe('?q=date')
  })

  it('shows every part at once when Parts is pressed during a search', async () => {
    open('/parts')
    await userEvent.type(field(), 'date')
    expect(title()).toContain(' of ')
    act(() => screen.getByText('All of them').click())
    expect(location.search).toBe('')
    expect(field().value).toBe('')
    expect(title()).toMatch(/^\d+ parts and/)
    expect(screen.getByRole('heading', { name: /^Components/ })).toBeTruthy()
  })
})

describe('the prompt for an AI agent', () => {
  it('names the part, how to add it, when to use it and one rule', () => {
    for (const part of catalog.parts as unknown as Part[]) {
      const text = promptFor(part)
      expect(text).toContain(part.title)
      expect(text).toContain(`npx shadcn@latest add MehulKumars/kulfi-ui/${part.name}`)
      expect(text).not.toMatch(/undefined|\.\./)
    }
  })
})

describe('the front page', () => {
  /** All chapters, also the ones that load after the first. */
  const whole = () => screen.findByRole('region', { name: /^Drawings/ }, { timeout: 30_000 })

  it('opens with parts that work, each with a way to its page', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
    history.replaceState(null, '', '/')
    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>,
    )
    await whole()
    expect(title()).toMatch(new RegExp(`^${seen.length} React parts`))
    const components = screen.getByRole('region', { name: /^Components/ })
    const here = within(components)
    expect(here.getByRole('button', { name: 'Save changes' })).toBeTruthy()
    expect(here.getAllByRole('switch').length).toBeGreaterThan(1)
    expect(here.getAllByRole('slider').length).toBeGreaterThan(0)
    // Shown at work, and once more in the list of all names.
    for (const link of here.getAllByRole('link', { name: 'Calendar' }))
      expect(link.getAttribute('href')).toBe('/parts/calendar')
    // Before anything else: what Kulfi UI is comes first, not how to install it.
    const use = document.querySelector('#project')
    expect(use && components.compareDocumentPosition(use) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('has a chapter for every part that can be seen, once', () => {
    const inChapters = chapters.flatMap((c) => c.groups.flatMap((g) => g.parts.map((p) => p.name)))
    expect(inChapters.toSorted()).toEqual(seen.map((p) => p.name).toSorted())
  })

  it('lists every component by name', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>,
    )
    await whole()
    const links = [...document.querySelectorAll('#components dl a')].map((a) => a.getAttribute('href'))
    expect(links).toHaveLength(chapters[0].count)
    expect(new Set(links).size).toBe(links.length)
  }, 40_000)

  it('has a picture of every part', () => {
    const missing = seen.filter((p) => !existsSync(`apps/docs/public/pictures/${p.name}.webp`))
    expect(missing.map((p) => p.name)).toEqual([])
  })
})

describe('a theme that was picked', () => {
  it('is there again after a reload, whichever it is', () => {
    const first = readFileSync('apps/docs/index.html', 'utf8')
    const known = /\/\^\(([a-z|]+)\)\$\/\.test\(theme\)/.exec(first)?.[1]?.split('|')
    expect(known).toEqual(themes.map((t) => t.id))
  })
})
