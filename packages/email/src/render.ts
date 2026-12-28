/**
 * Turns one list of blocks into an HTML email and its plain text, so the two never say
 * different things. Tables and inline styles, because Outlook and Gmail still need them.
 */
import type { EmailTheme } from './theme.ts'

export type Block =
  | { type: 'heading'; text: string }
  | { type: 'text'; text: string; quiet?: boolean }
  /** Large, spaced digits that can be selected with one double click. */
  | { type: 'code'; text: string }
  | { type: 'button'; text: string; href: string }
  /** A name and a value on each line. `strong` marks the sum. */
  | { type: 'rows'; rows: { label: string; note?: string; value: string; strong?: boolean }[] }
  /** Bars drawn with table cells, so they show with pictures switched off. */
  | { type: 'bars'; unit: string; bars: { label: string; value: number; max: number }[] }

export interface Sender {
  name: string
  url: string
  /** A postal address. The law asks for it in many countries. */
  address: string
}

export interface Email {
  subject: string
  /** The grey line beside the subject in the inbox. Not a repeat of the subject. */
  preview: string
  blocks: Block[]
  /** Why this person gets it, and how to stop it. */
  why: string
  stop?: { text: string; href: string }
}

export const escapeHtml = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

const link = (href: string) => {
  if (!/^(https:\/\/|mailto:)/.test(href))
    throw new Error(`Links in email must start with https:// or mailto:. Got "${href}".`)
  return escapeHtml(href)
}

const table = 'role="presentation" cellpadding="0" cellspacing="0" border="0"'

/** Each class goes with an inline colour. In dark mode the class wins with !important. */
const ROLES = {
  page: { background: 'sunken' },
  panel: { background: 'card' },
  ink: { color: 'foreground' },
  quiet: { color: 'muted-foreground' },
  code: { background: 'brand-soft', color: 'foreground' },
  button: { background: 'primary' },
  label: { color: 'primary-foreground' },
  line: { 'border-color': 'border' },
  bar: { background: 'brand' },
  track: { background: 'muted' },
} as const
type Role = keyof typeof ROLES

function value(colors: Record<string, string>, name: string) {
  const v = colors[name]
  if (!v) throw new Error(`The theme has no colour "${name}".`)
  return v
}

export function renderHtml(email: Email, sender: Sender, theme: EmailTheme): string {
  const css = (role: Role, colors = theme.light, end = '') =>
    Object.entries(ROLES[role])
      .map(([k, name]) => `${k === 'background' ? 'background-color' : k}:${value(colors, name)}${end}`)
      .join(';')
  const bg = (role: 'page' | 'panel' | 'code' | 'button' | 'bar' | 'track') =>
    `bgcolor="${value(theme.light, ROLES[role].background)}"`
  const type = (size: number, line: number, weight = 400, family = theme.font.sans) =>
    `font-family:${family};font-size:${size}px;line-height:${line}px;font-weight:${weight}`
  const row = (inner: string, space: number) => `<tr><td style="padding:0 0 ${space}px">${inner}</td></tr>`

  const block = (b: Block): string => {
    switch (b.type) {
      case 'heading':
        return row(
          `<h1 class="ink" style="margin:0;${type(28, 34, 600, theme.font.display)};${css('ink')}">${escapeHtml(b.text)}</h1>`,
          16,
        )
      case 'text': {
        const role = b.quiet ? 'quiet' : 'ink'
        return row(
          `<p class="${role}" style="margin:0;${b.quiet ? type(14, 21) : type(16, 25)};${css(role)}">${escapeHtml(b.text)}</p>`,
          20,
        )
      }
      case 'code':
        return row(
          `<table ${table} width="100%"><tr><td class="code" ${bg('code')} align="center" style="padding:22px 12px;border-radius:${theme.radius.control}px;${type(36, 42, 600, theme.font.mono)};letter-spacing:6px;${css('code')}">${escapeHtml(b.text)}</td></tr></table>`,
          24,
        )
      case 'button':
        return row(
          `<table ${table}><tr><td class="button" ${bg('button')} style="border-radius:${theme.radius.control}px;${css('button')}"><a class="label" href="${link(b.href)}" style="display:inline-block;padding:13px 22px;${type(16, 22, 600)};text-decoration:none;${css('label')}">${escapeHtml(b.text)}</a></td></tr></table>`,
          24,
        )
      case 'rows':
        return row(
          `<table ${table} width="100%">${b.rows
            .map((r) => {
              const cell = `border-top-width:1px;border-top-style:solid;padding:12px 0;vertical-align:top;${css('line')}`
              const weight = r.strong ? 600 : 400
              const note = r.note
                ? `<br><span class="quiet" style="${type(14, 20)};${css('quiet')}">${escapeHtml(r.note)}</span>`
                : ''
              return `<tr><td class="ink line" style="${cell};${type(16, 24, weight)};${css('ink')}">${escapeHtml(r.label)}${note}</td><td class="ink line" align="right" style="${cell};padding-left:16px;white-space:nowrap;${type(16, 24, weight)};${css('ink')}">${escapeHtml(r.value)}</td></tr>`
            })
            .join('')}</table>`,
          20,
        )
      case 'bars':
        return row(
          `<table ${table} width="100%">${b.bars
            .map((x) => {
              const full = Math.max(0, Math.min(100, Math.round((x.value / x.max) * 100)))
              const part = (role: 'bar' | 'track', width: number) =>
                width > 0
                  ? `<td class="${role}" ${bg(role)} width="${width}%" height="10" style="height:10px;font-size:0;line-height:0;${css(role)}">&nbsp;</td>`
                  : ''
              return `<tr><td class="ink" style="padding:0 0 6px;${type(15, 20)};${css('ink')}">${escapeHtml(x.label)}</td><td class="ink" align="right" style="padding:0 0 6px;${type(15, 20)};${css('ink')}">${x.value} of ${x.max} ${escapeHtml(b.unit)}</td></tr><tr><td colspan="2" style="padding:0 0 16px"><table ${table} width="100%"><tr>${part('bar', full)}${part('track', 100 - full)}</tr></table></td></tr>`
            })
            .join('')}</table>`,
          8,
        )
    }
  }

  const dark = (Object.keys(ROLES) as Role[])
    .map((r) => `    .${r}{${css(r, theme.dark, ' !important')}}`)
    .join('\n')
  const stop = email.stop
    ? ` <a class="quiet" href="${link(email.stop.href)}" style="text-decoration:underline;${css('quiet')}">${escapeHtml(email.stop.text)}</a>`
    : ''

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escapeHtml(email.subject)}</title>
<style>
  :root{color-scheme:light dark;supported-color-schemes:light dark}
  @media (max-width:620px){.pad{padding-left:20px !important;padding-right:20px !important}}
  @media (prefers-color-scheme:dark){
${dark}
  }
</style>
</head>
<body class="page" ${bg('page')} style="margin:0;padding:0;-webkit-text-size-adjust:100%;${css('page')}">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escapeHtml(email.preview)}${'&#8199;&#847; '.repeat(40)}</div>
<table ${table} width="100%" class="page" ${bg('page')} style="${css('page')}"><tr><td align="center" style="padding:32px 0">
<!--[if mso]><table ${table} width="600"><tr><td><![endif]-->
<table ${table} width="100%" style="max-width:600px;text-align:left">
<tr><td class="pad" style="padding:0 40px 20px"><a class="ink" href="${link(sender.url)}" style="text-decoration:none;${type(18, 24, 600)};${css('ink')}">${escapeHtml(sender.name)}</a></td></tr>
<tr><td class="panel pad" ${bg('panel')} style="padding:40px 40px 20px;border-radius:${theme.radius.panel}px;${css('panel')}"><table ${table} width="100%">
${email.blocks.map(block).join('\n')}
</table></td></tr>
<tr><td class="quiet pad" style="padding:24px 40px 0;${type(13, 20)};${css('quiet')}">${escapeHtml(email.why)}${stop}<br>${escapeHtml(sender.name)}, ${escapeHtml(sender.address)}</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>
`
}

const wrap = (text: string, width = 72) => {
  const lines = ['']
  for (const word of text.split(/\s+/)) {
    const last = lines[lines.length - 1] as string
    if (last && last.length + word.length + 1 > width) lines.push(word)
    else lines[lines.length - 1] = last ? `${last} ${word}` : word
  }
  return lines.join('\n')
}

export function renderText(email: Email, sender: Sender): string {
  const block = (b: Block): string => {
    switch (b.type) {
      case 'heading':
      case 'text':
        return wrap(b.text)
      case 'code':
        return `    ${b.text}`
      case 'button':
        return `${b.text}:\n${b.href}`
      case 'rows':
        return b.rows.map((r) => `${r.label}${r.note ? ` (${r.note})` : ''}: ${r.value}`).join('\n')
      case 'bars':
        return b.bars.map((x) => `${x.label}: ${x.value} of ${x.max} ${b.unit}`).join('\n')
    }
  }
  const stop = email.stop ? `\n${email.stop.text}: ${email.stop.href}` : ''
  return `${email.blocks.map(block).join('\n\n')}\n\n-- \n${wrap(email.why)}${stop}\n${sender.name}, ${sender.address}\n`
}
