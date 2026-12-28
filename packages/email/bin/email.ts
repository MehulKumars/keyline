#!/usr/bin/env node
/**
 * Writes the emails of a product in the look of a theme.
 *
 *   node packages/email/bin/email.ts --theme lino --out dist
 *   node packages/email/bin/email.ts --theme folio --data my-emails.json --only receipt
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import {
  type EmailData,
  renderHtml,
  renderText,
  sample,
  type TemplateName,
  templates,
  themeById,
} from '../src/index.ts'

const names = Object.keys(templates) as TemplateName[]

function main() {
  const { values } = parseArgs({
    options: {
      theme: { type: 'string', default: 'primer' },
      out: { type: 'string', default: 'emails' },
      data: { type: 'string' },
      only: { type: 'string' },
      replace: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  })
  if (values.help) {
    console.log(
      `email --theme <name> --out <folder> [--data <file.json>] [--only ${names.join('|')}] [--replace]`,
    )
    return
  }
  const wanted = values.only ? values.only.split(',') : names
  const unknown = wanted.find((n) => !names.includes(n as TemplateName))
  if (unknown) throw new Error(`There is no email "${unknown}". Choose from ${names.join(', ')}.`)

  const theme = themeById(values.theme)
  // Your file replaces the sample part by part: sender, code, welcome, receipt, week.
  const own: Partial<EmailData> = values.data ? JSON.parse(readFileSync(values.data, 'utf8')) : {}
  const data = { ...sample, ...own }
  const made = (wanted as TemplateName[]).map((name) => {
    const email = templates[name](data)
    const html = renderHtml(email, data.sender, theme)
    return { name, email, html, text: renderText(email, data.sender) }
  })
  // A template with the same name may be written by hand.
  const taken = made
    .flatMap(({ name, html, text }) => [
      [join(values.out, `${name}.html`), html] as const,
      [join(values.out, `${name}.txt`), text] as const,
    ])
    .filter(([path, content]) => existsSync(path) && readFileSync(path, 'utf8') !== content)
  if (taken.length && !values.replace)
    throw new Error(
      `Already there, and different: ${taken.map(([path]) => path).join(', ')}. Nothing was written. Use --replace to write over them.`,
    )
  const missing = values.data ? Object.keys(sample).filter((k) => !(k in own)) : []
  if (missing.length)
    console.warn(
      `Your file has no ${missing.join(', ')}, so the sample stands there. Do not send that to anyone.`,
    )
  mkdirSync(values.out, { recursive: true })
  for (const { name, email, html, text } of made) {
    writeFileSync(join(values.out, `${name}.html`), html)
    writeFileSync(join(values.out, `${name}.txt`), text)
    console.log(
      `${join(values.out, name)}.html and .txt  ${(html.length / 1024).toFixed(1)} kB  "${email.subject}"`,
    )
  }
}

try {
  main()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
