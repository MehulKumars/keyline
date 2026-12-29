// @vitest-environment node
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (path: string) =>
  JSON.parse(readFileSync(join(import.meta.dirname, '../..', path), 'utf8')) as unknown
const entry = read('.github/listing/shadcn.json') as Record<string, string>
const { items, homepage } = read('registry.json') as {
  homepage: string
  items: { name: string; description?: string; files?: Record<string, unknown>[] }[]
}

describe('the entry for the shadcn directory', () => {
  it('has the shape their check asks for', () => {
    expect(entry.name).toMatch(/^@[a-zA-Z0-9][a-zA-Z0-9_-]*$/)
    expect(entry.homepage).toBe(homepage)
    expect(entry.url).toBe(`${homepage}/r/{name}.json`)
    expect(entry.description?.length).toBeLessThan(180)
    expect(entry.logo).toMatch(/^<svg [^>]*viewBox='[^']+'[^>]*>.*<\/svg>$/)
    expect(entry.logo).toContain('var(--foreground)')
  })
  it('does not take a name that belongs to somebody else', () => {
    expect(['@keyline', '@keyline-ui']).not.toContain(entry.name)
  })
})

describe('the catalogue behind it', () => {
  it('describes everything, once, and sends no code along', () => {
    expect(new Set(items.map((i) => i.name)).size).toBe(items.length)
    for (const item of items) {
      expect(item.name).toMatch(/^[a-z0-9][a-z0-9-]*$/)
      expect(item.description, item.name).toBeTruthy()
      for (const file of item.files ?? []) expect(file).not.toHaveProperty('content')
    }
  })
})
