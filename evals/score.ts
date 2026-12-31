#!/usr/bin/env node
/**
 * Scores what an AI made from a brief, as far as a machine can.
 *
 *   node evals/score.ts                                  prints the briefs
 *   node evals/score.ts bakery-orders <address> <folder> scores the running page and its code
 *
 * 100 is not a good page. It is a page without measurable faults, and a person still has to look at it. Use it to
 * compare: the same brief and the same AI, with Kulfi UI and without it, or before and after a change of the skill.
 */
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { findPlaywright, look, openBrowser, report } from '../packages/look/src/index.ts'
import { briefs } from './briefs.ts'

const [id, address, folder] = process.argv.slice(2)
const brief = briefs.find((b) => b.id === id)
if (!brief || !address) {
  for (const b of briefs) console.log(`${b.id}\n  ${b.ask}\n`)
  process.exit(id && !brief ? 2 : 0)
}

const chromium = await findPlaywright()
if (!chromium) throw new Error('Playwright is missing: pnpm install')
const browser = await openBrowser(chromium)
const seen = await look(browser, address, { out: join('shots/evals', brief.id) })
// One of the names between the bars is enough.
const names = await Promise.all(
  brief.needs.map(async (need) => {
    const { findings } = await look(browser, address, { widths: [1440], out: false, expect: need.split('|') })
    const missing = findings.filter((f) => f.rule === 'missing-control').length
    return { need, there: missing < need.split('|').length }
  }),
)
await browser.close()

const code = folder
  ? spawnSync(
      process.execPath,
      [join(import.meta.dirname, '../packages/check/bin/check.ts'), folder, '--json'],
      {
        encoding: 'utf8',
        maxBuffer: 64e6,
      },
    )
  : null
const breaks: { level: string }[] = code?.stdout
  ? JSON.parse(code.stdout).results.flatMap((r: { findings: { level: string }[] }) => r.findings)
  : []

const kinds = (level: string) =>
  new Set(seen.findings.filter((f) => f.level === level).map((f) => f.rule)).size
const wrong = kinds('error')
const see = kinds('look')
const there = names.filter((n) => n.there).length
const share = there / names.length
const clean = Math.max(0, 40 - wrong * 8) + Math.max(0, 10 - see * 2) + Math.max(0, 10 - breaks.length)
// The job first: a flawless page on which it cannot be done is worth little.
const score = Math.round(40 * share + clean * (0.3 + 0.7 * share))
console.log(`${brief.id}: ${score} of 100

Controls people need: ${there} of ${names.length}${names.some((n) => !n.there) ? `, missing: ${names.flatMap((n) => (n.there ? [] : [n.need.replaceAll('|', ' or ')])).join('; ')}` : ''}
Kinds of faults on the page: ${wrong}, to look at: ${see}
Broken rules in the code: ${code ? breaks.length : 'not looked at, give the folder'}

${report(seen.findings, 3)}

Seen first: ${seen.first.join(', then ')}
It should be: ${brief.first}
For: ${brief.who}
What usually goes wrong: ${brief.trap}
Pictures: shots/evals/${brief.id}`)
