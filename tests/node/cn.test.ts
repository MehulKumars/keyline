// @vitest-environment node
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { extendTailwindMerge } from 'tailwind-merge'
import { __unstable__loadDesignSystem as load } from 'tailwindcss'
import { describe, expect, it } from 'vitest'
import { cn } from '@/lib/cn'

/** What `cn` was before we wrote our own. It stays here as the one to compare with. */
const theirs = extendTailwindMerge({ cacheSize: 0 })

const VALUES = [
  '[14px]',
  '[#fff]',
  '(--x)',
  '[length:var(--x)]',
  '[color:var(--x)]',
  '[url(x.png)]',
  '[50%_20%]',
]
/** Here the two differ, and Tailwind agrees with us: the first sets a position, the second a family or a weight. */
const OURS = /^(?:bg|mask)-\[(?:14px|50%_20%)\]$|^font-\[/

const css = readFileSync(createRequire(import.meta.url).resolve('tailwindcss/theme.css'), 'utf8')
const tailwind = await load(`${css}\n@tailwind utilities;`, { base: import.meta.dirname })

/** Every kind of class Tailwind makes CSS for. Of those that do the same, such as `p-1` and `p-2`, two are enough. */
function kinds() {
  const names = tailwind.getClassList().map(([name]) => name)
  const roots = new Set(names.map((name) => name.replace(/-[^-]+$/, '')))
  const all = [...names, ...[...roots].flatMap((root) => VALUES.map((value) => `${root}-${value}`))]
  const made = tailwind.candidatesToCss(all)
  const found: string[][] = []
  for (const name of all.filter((n, i) => made[i] && !OURS.test(n))) {
    const same = found.find(([one]) => theirs(`${one} ${name}`) === name && theirs(`${name} ${one}`) === one)
    if (!same) found.push([name])
    else if (same.length < 2 || name.endsWith(']')) same.push(name)
  }
  return found
}

describe('cn', () => {
  it('agrees with tailwind-merge on every kind of class', () => {
    const found = kinds()
    expect(found.length).toBeGreaterThan(350)
    const different: string[] = []
    for (const name of found.flat())
      for (const [one] of found)
        for (const text of [`${name} ${one}`, `${one} ${name}`])
          if (cn(text) !== theirs(text)) different.push(`${text}: ${cn(text)}, theirs: ${theirs(text)}`)
    expect(different).toEqual([])
  }, 60_000)

  it.each([
    ['p-2 p-4', 'p-4'],
    ['px-2 p-4', 'p-4'],
    ['p-4 px-2', 'p-4 px-2'],
    ['h-control-md h-9', 'h-9'],
    ['shadow-panel shadow-sm', 'shadow-sm'],
    ['duration-quick duration-100', 'duration-100'],
    ['rounded-inner-1 rounded-lg', 'rounded-lg'],
    ['text-sm text-brand-text text-lg/7', 'text-brand-text text-lg/7'],
    ['hover:sm:p-2 sm:hover:p-4', 'sm:hover:p-4'],
    ['*:hover:p-2 hover:*:p-4', '*:hover:p-2 hover:*:p-4'],
    ['p-2 hover:p-4 p-3', 'hover:p-4 p-3'],
    ['p-2! p-4', 'p-2! p-4'],
    ['!p-2 p-4!', 'p-4!'],
    ['-mt-2 mt-4', 'mt-4'],
    ['[mask-type:alpha] [mask-type:luminance]', '[mask-type:luminance]'],
    ['[&>svg]:size-4 [&>svg]:size-5', '[&>svg]:size-5'],
    ['data-[side=top]:p-1 data-[side=top]:p-2', 'data-[side=top]:p-2'],
    ['bg-(--surface) bg-[color-mix(in_oklch,red,blue)]', 'bg-[color-mix(in_oklch,red,blue)]'],
    // Tailwind reads these as a position and as a family.
    ['bg-auto bg-[14px]', 'bg-auto bg-[14px]'],
    ['font-bold font-[Open_Sans]', 'font-bold font-[Open_Sans]'],
    // Names of your own stay, also when they begin like one of Tailwind's.
    ['top-bar top-0 hit-area hit-area-small', 'top-bar top-0 hit-area hit-area-small'],
    [
      'select-box select-none content-area content-center',
      'select-box select-none content-area content-center',
    ],
  ])('%s', (given, left) => expect(cn(given)).toBe(left))

  it('adds nothing to the CSS of a project', async () => {
    // Tailwind reads this file too. Its reader comes with the package for Vite.
    const vite = createRequire(import.meta.url).resolve('@tailwindcss/vite')
    const { Scanner } = createRequire(vite)('@tailwindcss/oxide')
    const content = readFileSync(join(import.meta.dirname, '../../registry/lib/cn.ts'), 'utf8')
    const words: string[] = new Scanner({}).scanFiles([{ content, extension: 'ts' }])
    const made = tailwind.candidatesToCss(words)
    expect(words.filter((_, i) => made[i])).toEqual([])
  })

  it('takes lists, conditions and nothing at all', () => {
    expect(cn('a', ['b', [false, 'c']], { d: true, e: 0 }, null, undefined, 0, 1, true)).toBe('a b c d 1')
    expect(cn()).toBe('')
  })
})
