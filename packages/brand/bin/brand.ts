#!/usr/bin/env node
/**
 * Makes every picture a site or app needs from one mark.
 *
 *   node packages/brand/bin/brand.ts --mark logo.svg --name "Earshot" --theme blueberry --out public
 *   node packages/brand/bin/brand.ts --config brand.json
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { themes } from '../../tokens/src/index.ts'
import { type BrandInput, layouts, makeKit, type Picture, styles } from '../src/index.ts'

const list = (o: Record<string, string>) =>
  Object.entries(o)
    .map(([k, v]) => `    ${k.padEnd(10)}${v}`)
    .join('\n')

const HELP = `Makes every picture a site or app needs from one mark.

  node packages/brand/bin/brand.ts --mark logo.svg --name "Earshot" --theme blueberry --out public

  --name          Name of the project (required)
  --mark          SVG file. Without it a monogram is made from the name
  --mark-dark     Second SVG for dark backgrounds, for marks with several colours
  --theme         ${themes.map((t) => t.id).join(', ')}
  --color         Your own brand colour, such as "#0b6e4f"
  --out           Folder to write to (public)
  --head          Where to write the tags (head.html in the same folder)
  --url           Address of the site, such as https://earshot.app
  --base          Folder the files are served from, such as /earshot/
  --description   One sentence for search results and previews
  --title         Headline on the share pictures (the name)
  --by            Who said the quote: "Name, role"
  --picture       PNG or JPEG for the picture layout
  --mode          light or dark share pictures
  --tile          What icons stand on: brand, ink or paper
  --favicon       mark or tile
  --config        JSON file with any of the above. brand.json is read by itself
  --replace       Write over files that are already there and look different

  --og            Layout of the share pictures
${list(layouts)}

  --style         How to draw the monogram
${list(styles)}
`

function readPicture(path: string): Picture {
  const file = readFileSync(path)
  const type = extname(path).toLowerCase()
  if (type === '.png' && file.readUInt32BE(0) === 0x89504e47)
    return {
      href: `data:image/png;base64,${file.toString('base64')}`,
      width: file.readUInt32BE(16),
      height: file.readUInt32BE(20),
    }
  if ((type === '.jpg' || type === '.jpeg') && file.readUInt16BE(0) === 0xffd8) {
    // The size is in the first "start of frame" block.
    for (let at = 2; at < file.length; at += 2 + file.readUInt16BE(at + 2)) {
      const kind = file.readUInt8(at + 1)
      if (kind >= 0xc0 && kind <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(kind))
        return {
          href: `data:image/jpeg;base64,${file.toString('base64')}`,
          height: file.readUInt16BE(at + 5),
          width: file.readUInt16BE(at + 7),
        }
    }
  }
  throw new Error(`${path} is not a PNG or JPEG file`)
}

function main() {
  const text = { type: 'string' } as const
  const { values } = parseArgs({
    options: {
      name: text,
      mark: text,
      'mark-dark': text,
      theme: text,
      color: text,
      out: text,
      head: text,
      url: text,
      base: text,
      description: text,
      title: text,
      by: text,
      picture: text,
      mode: text,
      tile: text,
      favicon: text,
      config: text,
      og: text,
      style: text,
      replace: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  })
  if (values.help) return console.log(HELP)
  const configPath = values.config ?? (existsSync('brand.json') ? 'brand.json' : undefined)
  const config = configPath ? (JSON.parse(readFileSync(configPath, 'utf8')) as Record<string, string>) : {}
  const known = [
    '$schema',
    'name',
    'mark',
    'markDark',
    'theme',
    'color',
    'out',
    'head',
    'url',
    'base',
    'description',
    'title',
    'by',
    'picture',
    'mode',
    'tile',
    'favicon',
    'og',
    'style',
  ]
  const strange = Object.keys(config).filter((k) => !known.includes(k))
  if (strange.length) throw new Error(`${configPath}: does not know ${strange.join(', ')}`)
  // Paths in the config start from the config file, paths on the command line from where you are.
  const beside = (p: string | undefined) => (p && configPath ? resolve(dirname(configPath), p) : p)
  const get = (key: string) => (values as Record<string, string | undefined>)[key] ?? config[key]
  const one = <T extends string>(key: string, allowed: readonly T[]) => {
    const v = get(key)
    if (v && !allowed.includes(v as T))
      throw new Error(`--${key} must be one of ${allowed.join(', ')}, not "${v}"`)
    return v as T | undefined
  }
  const markPath = values.mark ?? beside(config.mark)
  const darkPath = values['mark-dark'] ?? beside(config.markDark)
  const picturePath = values.picture ?? beside(config.picture)
  const out = values.out ?? beside(config.out) ?? 'public'
  const [by, ...role] = get('by')?.split(',') ?? []
  const input: BrandInput = {
    name: get('name') ?? '',
    mark: markPath && readFileSync(markPath, 'utf8'),
    markDark: darkPath && readFileSync(darkPath, 'utf8'),
    style: one('style', Object.keys(styles) as (keyof typeof styles)[]),
    theme: get('theme'),
    color: get('color'),
    description: get('description'),
    url: get('url'),
    base: get('base'),
    tile: one('tile', ['brand', 'ink', 'paper']),
    favicon: one('favicon', ['mark', 'tile']),
    og: {
      layout: one('og', Object.keys(layouts) as (keyof typeof layouts)[]),
      title: get('title'),
      by: by ? { name: by.trim(), role: role.join(',').trim() || undefined } : undefined,
      picture: picturePath ? readPicture(picturePath) : undefined,
      mode: one('mode', ['light', 'dark']),
    },
  }
  const { files, notes } = makeKit(input)
  const head = values.head ?? beside(config.head) ?? join(out, 'head.html')
  // An icon or a manifest that is already there may be made by hand.
  const place = (file: string) => (file === 'head.html' ? head : join(out, file))
  const taken = [...files].filter(
    ([file, content]) =>
      existsSync(place(file)) && !readFileSync(place(file)).equals(Buffer.from(content as string)),
  )
  if (taken.length && !values.replace)
    throw new Error(
      `Already there, and different: ${taken.map(([file]) => relative('.', place(file))).join(', ')}. Nothing was written. Use --replace to write over them.`,
    )
  mkdirSync(out, { recursive: true })
  mkdirSync(dirname(head), { recursive: true })
  for (const [file, content] of files) {
    writeFileSync(place(file), content)
    console.log(`  ${file.padEnd(24)}${(Buffer.byteLength(content) / 1024).toFixed(1).padStart(7)} KB`)
  }
  console.log(
    `\n${files.size} files in ${relative('.', out) || '.'}. Paste ${relative('.', head)} into the <head> of your page.`,
  )
  for (const note of notes) console.log(`Note: ${note}`)
}

try {
  main()
} catch (error) {
  const { code, path, message } = error as NodeJS.ErrnoException
  console.error(code === 'ENOENT' && path ? `There is no file ${path}` : message)
  process.exit(1)
}
