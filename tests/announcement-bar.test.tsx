import { act } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, test, vi } from 'vitest'
import { AnnouncementBar } from '@/components/blocks/announcement-bar'

const bar = <AnnouncementBar remember="hours">We open later.</AnnouncementBar>

/** What a browser does with the page from the server: put it in, then run the script inside it. */
function arrive() {
  document.body.innerHTML = `<div id="root">${renderToString(bar)}</div>`
  const root = document.getElementById('root') as HTMLElement
  const script = root.querySelector('script') as HTMLScriptElement
  Object.defineProperty(document, 'currentScript', { value: script, configurable: true })
  new Function(script.textContent ?? '')()
  return root
}

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

test('a closed bar is hidden before React starts, and gone after', async () => {
  localStorage.setItem('announcement:hours', 'closed')
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
  const root = arrive()
  expect(root.querySelector('aside')?.hidden).toBe(true)
  await act(async () => {
    hydrateRoot(root, bar)
  })
  expect(root.querySelector('aside')).toBeNull()
  expect(errors).not.toHaveBeenCalled()
})

test('a bar nobody closed stays, and its script leaves', async () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
  const root = arrive()
  expect(root.querySelector('aside')?.hidden).toBe(false)
  await act(async () => {
    hydrateRoot(root, bar)
  })
  expect(root.querySelector('aside')?.textContent).toContain('We open later.')
  expect(root.querySelector('script')).toBeNull()
  expect(errors).not.toHaveBeenCalled()
})
