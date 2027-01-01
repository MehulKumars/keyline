/**
 * Writes shadcn/ui's own source (Base UI, style Nova) the way its command line would: the names of the style are
 * replaced by the classes they stand for. Give it a clone of github.com/shadcn-ui/ui.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const from = `${process.argv[2]}/apps/v4/registry`
const css = readFileSync(`${from}/styles/style-nova.css`, 'utf8')
const map = new Map([...css.matchAll(/\.(cn-[\w-]+)\s*\{\s*@apply ([^;]+);/g)].map((m) => [m[1], m[2]]))
mkdirSync('apps/shadcn/ui', { recursive: true })
for (const name of [
  'button',
  'dialog',
  'input',
  'label',
  'select',
  'checkbox',
  'switch',
  'radio-group',
  'tabs',
  'table',
  'badge',
  'dropdown-menu',
  'tooltip',
  'field',
  'separator',
  'toast',
]) {
  let text = readFileSync(`${from}/bases/base/ui/${name}.tsx`, 'utf8')
  text = text.replace(/\bcn-[\w-]+\b/g, (word) => map.get(word) ?? '')
  text = text
    .replaceAll('from "@/registry/bases/base/ui/', 'from "./')
    .replace(/import \{ cn \} from "cn"/, 'import { cn } from "cn"')
  text = text.replace(/import \{ IconPlaceholder \} from .*\n/, '')
  const used = new Set()
  text = text.replace(/<IconPlaceholder([\s\S]*?)\/>/g, (_, props) => {
    const icon = props.match(/lucide="(\w+)"/)[1]
    used.add(icon)
    return `<${icon}${props.replace(/\s(lucide|tabler|hugeicons|phosphor|remixicon)="\w+"/g, '')}/>`
  })
  if (used.size)
    text = text.replace(
      /(import \* as React from "react"\n|"use client"\n\n)/,
      (m) => `${m}import { ${[...used].join(', ')} } from "lucide-react"\n`,
    )
  writeFileSync(`apps/shadcn/ui/${name}.tsx`, text)
}
