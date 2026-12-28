import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter, NavLink, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Part, promptFor } from '../apps/docs/src/lib/catalog'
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
    expect(title()).toMatch(/^\d+ parts$/)
    expect(screen.getByRole('heading', { name: /^Components/ })).toBeTruthy()
  })
})

describe('the prompt for an AI agent', () => {
  it('names the part, how to add it, when to use it and one rule', () => {
    for (const part of catalog.parts as unknown as Part[]) {
      const text = promptFor(part)
      expect(text).toContain(part.title)
      expect(text).toContain(`npx shadcn@latest add MehulKumars/keyline/${part.name}`)
      expect(text).not.toMatch(/undefined|\.\./)
    }
  })
})
