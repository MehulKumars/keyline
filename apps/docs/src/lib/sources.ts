import type { ComponentType } from 'react'

export type DemoModule = Record<string, ComponentType>

const demos = import.meta.glob<DemoModule>('../../../../registry/demos/*.tsx')
const raw = import.meta.glob<string>('../../../../registry/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
})
const cache = new Map<string, Promise<unknown>>()

function once<T>(key: string, make: () => Promise<T>) {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key) as Promise<T>
}

export const loadDemos = (name: string) =>
  once(
    `demo:${name}`,
    () => demos[`../../../../registry/demos/${name}.tsx`]?.() ?? Promise.resolve({} as DemoModule),
  )

/** The text of a file, by its path from the root of the repository. */
export const loadSource = (path: string) =>
  once(`raw:${path}`, () => raw[`../../../../${path}`]?.() ?? Promise.resolve(''))

export interface DemoText {
  /** The comment above the demo, as one plain sentence. */
  note: string
  code: string
}

/** Cuts one demo out of its file, with the helpers and imports it uses and nothing else. */
export function cutDemo(file: string, name: string): DemoText {
  const blocks: string[] = []
  let open = false
  for (const line of file.split('\n')) {
    const starts = /^(import|export|const|let|function|async|type|interface|\/\*|\/\/)/.test(line)
    // A comment stays with the statement under it.
    if (starts && !open) blocks.push(line)
    else if (blocks.length) blocks[blocks.length - 1] += `\n${line}`
    else blocks.push(line)
    if (/^(\/\*|\/\/)/.test(line)) open = true
    else if (starts) open = false
  }
  const isImport = (b: string) => b.startsWith('import')
  const nameOf = (b: string) =>
    b.match(/^(?:export )?(?:async )?(?:const|let|function|type|interface) (\w+)/m)?.[1]
  const main = blocks.find((b) => !isImport(b) && nameOf(b) === name)
  if (!main) return { note: '', code: file }

  const used = new Set([main])
  const uses = (id: string) => [...used].some((b) => new RegExp(`\\b${id}\\b`).test(b))
  for (let before = 0; before !== used.size; ) {
    before = used.size
    for (const b of blocks) {
      const id = nameOf(b)
      if (!isImport(b) && id && uses(id)) used.add(b)
    }
  }
  const imports = blocks.filter(isImport).flatMap((b) => {
    const list = b.match(/\{([\s\S]*)\}/)?.[1]
    if (!list) return uses(b.match(/import (?:\* as )?(\w+)/)?.[1] ?? '') ? [b.trim()] : []
    const names = list
      .split(',')
      .map((n) => n.trim())
      .filter(
        (n) =>
          n &&
          uses(
            n
              .replace(/^type /, '')
              .split(' as ')
              .pop() as string,
          ),
      )
    if (!names.length) return []
    const short = b.trim().replace(/\{[\s\S]*\}/, `{ ${names.join(', ')} }`)
    return [short.length <= 90 ? short : b.trim().replace(/\{[\s\S]*\}/, `{\n  ${names.join(',\n  ')},\n}`)]
  })
  const note = main
    .match(/^\/\*\*([\s\S]*?)\*\//)?.[1]
    ?.replace(/^\s*\* ?/gm, '')
    .replace(/\s+/g, ' ')
    .trim()
  const body = blocks.filter((b) => used.has(b)).map((b) => b.replace(/^\/\*\*[\s\S]*?\*\/\n/, '').trim())
  return { note: note ?? '', code: [imports.join('\n'), ...body].filter(Boolean).join('\n\n') }
}
