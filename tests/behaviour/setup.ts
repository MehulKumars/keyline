import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

/** jsdom has no layout, so a few browser features need a stand-in. */
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
export function browser() {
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
}
browser()
afterEach(cleanup)
