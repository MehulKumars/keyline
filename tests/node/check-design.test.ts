// @vitest-environment node
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const page = (jsx: string) => `export function Page() {\n  return <main>${jsx}</main>\n}\n`

describe('the single file people copy', () => {
  const bundle = join(process.cwd(), 'packages/check/dist/check.mjs')
  const dir = mkdtempSync(join(tmpdir(), 'check-'))
  it('needs no packages', () => {
    expect([...readFileSync(bundle, 'utf8').matchAll(/from "(?!node:)([^"]+)"/g)].map((m) => m[1])).toEqual(
      [],
    )
  })
  it('fails on a bad page and passes a good one', () => {
    writeFileSync(join(dir, 'a.tsx'), page('<p className="bg-red-500">Hi</p>'))
    const bad = spawnSync('node', [bundle, '--json'], { cwd: dir, encoding: 'utf8' })
    expect(bad.status).toBe(1)
    expect(JSON.parse(bad.stdout)).toMatchObject({ passed: false, results: [{ file: 'a.tsx' }] })
    writeFileSync(join(dir, 'a.tsx'), page('<p className="bg-card">Hi</p>'))
    expect(execFileSync('node', [bundle, 'a.tsx'], { cwd: dir, encoding: 'utf8' })).toContain(
      'nothing breaks',
    )
  })
  it('knows the parts of the project, also when components.json keeps them elsewhere', () => {
    mkdirSync(join(dir, 'app/src/kit'), { recursive: true })
    writeFileSync(join(dir, 'app/components.json'), '{ "aliases": { "ui": "@/kit" } }')
    writeFileSync(
      join(dir, 'app/src/kit/button.tsx'),
      'export const Button = () => <button type="button">Hi</button>',
    )
    writeFileSync(join(dir, 'app/src/page.tsx'), page('<button type="button">Save</button>'))
    const run = spawnSync('node', [bundle, 'app/src/page.tsx'], { cwd: dir, encoding: 'utf8' })
    expect(run.stdout).toContain('raw-element')
  })
})
