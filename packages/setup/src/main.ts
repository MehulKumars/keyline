import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { detect } from './detect.ts'
import type { Kit } from './kit.ts'
import { plan, themeInUse } from './plan.ts'

const NAMES = { vite: 'Vite', next: 'Next', astro: 'Astro', html: 'plain HTML' }

const help = (kit: Kit) => `Sets up Keyline in a new or existing project. Safe to run again.

  node setup.mjs --theme <id> [--dir .]

  --theme     ${kit.themes.map((t) => t.id).join(', ')}
  --dir       the project folder, the current one when left out
  --dry-run   show what would change, and change nothing
  --replace   also overwrite style files and rules that were changed by hand

Themes
${kit.themes.map((t) => `  ${t.id.padEnd(12)}${t.goodFor}`).join('\n')}`

/** Returns the exit code. When something goes wrong halfway, every file goes back to what it was. */
export function main(kit: Kit, argv: string[], fonts?: string): number {
  const undo: { path: string; old: Buffer | null }[] = []
  try {
    return run(kit, argv, undo, fonts)
  } catch (e) {
    const stuck = undo.reverse().filter(({ path, old }) => {
      try {
        if (old) writeFileSync(path, old)
        else rmSync(path, { force: true })
        return false
      } catch {
        return true
      }
    })
    console.error(
      `${(e as Error).message}\n${stuck.length ? `These files could not be put back: ${stuck.map((s) => s.path).join(', ')}` : 'Nothing was changed.'}`,
    )
    return 1
  }
}

function run(kit: Kit, argv: string[], undo: { path: string; old: Buffer | null }[], fonts?: string): number {
  let values: { theme?: string; dir?: string; 'dry-run'?: boolean; replace?: boolean; help?: boolean }
  try {
    values = parseArgs({
      args: argv,
      options: {
        theme: { type: 'string' },
        dir: { type: 'string' },
        'dry-run': { type: 'boolean' },
        replace: { type: 'boolean' },
        help: { type: 'boolean', short: 'h' },
      },
    }).values
  } catch (e) {
    console.error(`${(e as Error).message}\n\n${help(kit)}`)
    return 2
  }
  if (values.help) {
    console.log(help(kit))
    return 0
  }
  const dir = resolve(values.dir ?? '.')
  const project = detect(dir)
  if (!project) {
    console.error(
      `No project found in ${dir}. Setup needs a package.json with Vite, Next or Astro, or an HTML page. In a monorepo, point --dir at one app. To start a project: npm create vite@latest`,
    )
    return 2
  }
  const theme = values.theme ?? themeInUse(dir)
  if (!theme || !kit.themes.some((t) => t.id === theme)) {
    console.error(
      `${theme ? `There is no theme "${theme}".` : 'Choose a theme with --theme.'}\n\n${help(kit)}`,
    )
    return 2
  }

  const dry = values['dry-run'] === true
  const { changes, notes, todo } = plan(project, kit, theme, values.replace, fonts)
  if (!dry)
    for (const c of changes) {
      if (c.how === 'same') continue
      const path = join(dir, c.path)
      if (c.how !== 'removed') mkdirSync(dirname(path), { recursive: true })
      undo.push({ path, old: existsSync(path) ? readFileSync(path) : null })
      if (c.how === 'removed') rmSync(path)
      else writeFileSync(path, c.content)
    }

  const out = [
    `Keyline with the theme ${theme}, in ${dir} (${NAMES[project.kind]}${project.css ? ', Tailwind 4' : ''})`,
    dry ? 'Dry run: nothing was changed.' : '',
    changes.map((c) => `  ${c.how.padEnd(9)}${c.path}`).join('\n'),
    notes.length ? `Good to know\n${notes.map((n) => `  - ${n}`).join('\n')}` : '',
    todo.length ? `Left to do\n${todo.map((t, i) => `  ${i + 1}. ${t}`).join('\n')}` : '',
    [
      'Next',
      ...(project.react && project.css
        ? ['  Add a part        npx shadcn@latest add MehulKumars/keyline/button']
        : []),
      `  Check the design  ${project.pkg ? project.run : 'node .keyline/check.mjs'}`,
      '  Look at a page    node .keyline/look.mjs http://localhost:5173',
    ].join('\n'),
  ]
  console.log(out.filter(Boolean).join('\n\n'))
  return 0
}
