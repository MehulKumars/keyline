// @vitest-environment node
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { exportsOf, importsOf, packageOf } from '../../scripts/imports.ts'

const root = join(import.meta.dirname, '../..')
const json = (path: string) => JSON.parse(readFileSync(join(root, path), 'utf8'))

describe('what the installer is told to fetch', () => {
  it('takes imports, and not the word "from" in a sentence, a comment or a code sample', () => {
    expect(importsOf('<LogoRow label="Reads migrations from" items={names} />')).toEqual([])
    expect(importsOf('/** Such as "Opens files from", "Runs on". */')).toEqual([])
    expect(importsOf("who: 'The shop you buy it from',\n},\n{\n  what: 'Delivery',")).toEqual([])
    expect(importsOf("const code = `import { keep } from 'larder'\nimport { b } from 'pantry'`")).toEqual([])
    expect(exportsOf('const code = `\nexport const forecast = 1\n`\nexport function DocsPage() {}')).toEqual([
      'DocsPage',
    ])
  })

  it('finds every way to import', () => {
    const code = [
      "import { cn } from '@/lib/cn'",
      "import {\n  XIcon,\n  type Icon,\n} from '@phosphor-icons/react'",
      "import type { ReactNode } from 'react'",
      "import 'one.css'",
      "export { a } from 'two'",
      "const later = () => import('three/four')",
    ].join('\n')
    expect(importsOf(code)).toEqual([
      '@/lib/cn',
      '@phosphor-icons/react',
      'react',
      'one.css',
      'two',
      'three/four',
    ])
    expect(packageOf('@base-ui/react/dialog')).toBe('@base-ui/react')
    expect(packageOf('three/four')).toBe('three')
  })

  it('names only packages this repository has itself', () => {
    const own = json('package.json').dependencies
    for (const { name, dependencies = [] } of json('registry.json').items)
      for (const d of dependencies) expect(own, `${name} asks for ${JSON.stringify(d)}`).toHaveProperty([d])
  })
})
