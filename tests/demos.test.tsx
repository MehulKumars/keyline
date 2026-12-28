import { render } from '@testing-library/react'
import type { ComponentType } from 'react'
import { describe, expect, it, vi } from 'vitest'

/** jsdom has no layout, so a few browser features need a stand-in. */
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
vi.stubGlobal('ResizeObserver', Observer)
vi.stubGlobal('IntersectionObserver', Observer)
vi.stubGlobal('matchMedia', (query: string) => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
}))
Element.prototype.scrollIntoView ??= () => {}
Element.prototype.getAnimations ??= () => []
HTMLCanvasElement.prototype.getContext = (() => null) as never

const demos = import.meta.glob<Record<string, ComponentType>>('../registry/demos/*.tsx', { eager: true })

describe.each(
  Object.entries(demos).map(([path, mod]) => [path.split('/').pop()?.replace('.tsx', ''), mod] as const),
)('%s', (_, mod) => {
  it.each(Object.entries(mod))('%s renders, and every control has a name', (_name, Demo) => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(<Demo />)
    expect(container.childElementCount).toBeGreaterThan(0)
    const nameless = [
      ...container.querySelectorAll('button, a[href], input:not([type=hidden]):not([aria-hidden=true])'),
    ]
      .filter((el) => !el.closest('[aria-hidden=true]'))
      .filter((el) => {
        const labelled =
          el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title')
        const label = el.id && container.querySelector(`label[for="${CSS.escape(el.id)}"]`)
        const alt = el.querySelector('img[alt]:not([alt=""]), svg[aria-label], svg title')
        return !(
          labelled ||
          label ||
          alt ||
          el.textContent?.trim() ||
          el.closest('label') ||
          el.getAttribute('placeholder')
        )
      })
      .map((el) => el.outerHTML.slice(0, 120))
    expect(nameless).toEqual([])
    const real = errors.mock.calls.map((c) => String(c[0])).filter((m) => !/not implemented|act\(/i.test(m))
    errors.mockRestore()
    expect(real).toEqual([])
  })
})
