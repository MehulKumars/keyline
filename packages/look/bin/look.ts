#!/usr/bin/env node
/** node look.mjs <address...> [--expect "a, b"] [--press "Open"] [--widths 390,1440] [--out folder] [--json] */
import { findPlaywright, look, openBrowser, report, rules } from '../src/index.ts'

const HELP = `Opens a page at phone, tablet and desktop width, in light and dark, measures it, and takes pictures.

  look <address> [more addresses]

  --expect "a, b"     names of what people must be able to do here: "Add member, Export, Filter by status"
  --press "a, b"      press these first, to look at a menu, a dialog or another tab
  --widths 390,1440   other widths. 700 and less is a phone. Default 390, 820, 1440
  --wait 1000         milliseconds to wait after loading, for a page that fetches late
  --out folder        where the pictures go. Default .keyline/look
  --no-pictures       only measure
  --json              the same as data
  --rules             list what is measured

The address can be http://localhost:5173, a page on the web, or file:///…/page.html.
It needs Playwright: npm install -D @playwright/test, and once npx playwright install chromium.`

const args = process.argv.slice(2)
const take = (name: string) => {
  const at = args.indexOf(name)
  if (at < 0) return undefined
  const [, value] = args.splice(at, 2)
  if (value === undefined || value.startsWith('--')) {
    console.error(`${name} needs a value\n\n${HELP}`)
    process.exit(2)
  }
  return value
}
const has = (name: string) => {
  const at = args.indexOf(name)
  if (at >= 0) args.splice(at, 1)
  return at >= 0
}
const list = (value?: string) =>
  value
    ?.split(',')
    .map((v) => v.trim())
    .filter(Boolean)

if (has('--help') || has('-h')) {
  console.log(HELP)
  process.exit(0)
}
if (has('--rules')) {
  console.log(rules.map((r) => `${r.id.padEnd(17)}${r.level.padEnd(7)}${r.why} ${r.fix}`).join('\n'))
  process.exit(0)
}
const expect = list(take('--expect'))
const press = list(take('--press'))
const widths = list(take('--widths'))?.map(Number)
const wait = Number(take('--wait') ?? 300)
const out = take('--out')
const json = has('--json')
const pictures = !has('--no-pictures')
const unknown = args.find((a) => a.startsWith('-'))
if (unknown || !args.length || widths?.some((w) => !(w >= 200)) || Number.isNaN(wait)) {
  console.error(
    `${unknown ? `Unknown option ${unknown}` : args.length ? 'A number is wrong' : 'Give the address of the page'}\n\n${HELP}`,
  )
  process.exit(2)
}

const chromium = await findPlaywright()
if (!chromium) {
  console.error('Playwright is not in this project. Run: npm install -D @playwright/test')
  process.exit(2)
}
const browser = await openBrowser(chromium).catch((e: Error) => {
  console.error(
    `No browser could be started. Run: npx playwright install chromium\n${e.message.split('\n')[0]}`,
  )
  process.exit(2)
})
const results = []
for (const address of args) {
  try {
    results.push(
      await look(browser, /^\w+:\/\//.test(address) ? address : `http://${address}`, {
        expect,
        press,
        widths,
        wait,
        out: pictures ? out : false,
      }),
    )
  } catch (e) {
    console.error(`${address} could not be opened: ${(e as Error).message.split('\n')[0]}`)
    await browser.close()
    process.exit(2)
  }
}
await browser.close()

if (json) console.log(JSON.stringify(results, null, 2))
else
  for (const r of results) {
    console.log(`${r.address}\n`)
    if (r.findings.length) console.log(`${report(r.findings)}\n`)
    if (r.first.length)
      console.log(`Seen first: ${r.first.join(', then ')}.\nIs that what people came for?\n`)
    for (const n of r.notes) console.log(`${n}\n`)
    if (r.pictures.length)
      console.log(`Pictures, open each one:\n${r.pictures.map((p) => `  ${p}`).join('\n')}\n`)
    const wrong = r.findings.filter((f) => f.level === 'error').length
    const see = r.findings.length - wrong
    console.log(
      wrong
        ? `${wrong} to fix${see ? `, ${see} to look at` : ''}.`
        : `Nothing is measurably wrong${see ? `, ${see} to look at` : ''}. That does not make it good: look at the pictures.`,
    )
  }
process.exit(results.every((r) => r.passed) ? 0 : 1)
