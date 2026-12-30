import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { ManifestChunk } from 'vite'
import type { Server } from './src/lib/page.ts'

/**
 * Writes every page of the site as a finished HTML file.
 *
 * The site used to be one empty page that the browser filled. People saw it, but a search engine, a link preview
 * or an AI agent that asked for a part got "not found" and nothing to read.
 */

const clean = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/** Everything the browser needs before a page can be used, so it is asked for at once and not one after the other. */
function firstFiles(manifest: Record<string, ManifestChunk>, keys: string[]) {
  const files = new Set<string>()
  const styles = new Set<string>()
  const seen = new Set<string>()
  const add = (key: string) => {
    const chunk = manifest[key]
    if (!chunk || seen.has(key)) return
    seen.add(key)
    files.add(chunk.file)
    for (const css of chunk.css ?? []) styles.add(css)
    for (const next of chunk.imports ?? []) add(next)
  }
  for (const key of keys) add(key)
  return { files, styles }
}

const ROOT = '<div id="root"></div>'
const HEAD = /<title>[\s\S]*?(?=<script)/

export async function writePages({ out, server, base }: { out: string; server: string; base: string }) {
  const { draw, pages, SITE, texts } = (await import(pathToFileURL(server).href)) as Server
  const template = readFileSync(join(out, 'index.html'), 'utf8')
  if (!template.includes(ROOT) || !HEAD.test(template))
    throw new Error('index.html changed: pages.ts cannot fill it')
  const manifest = JSON.parse(readFileSync(join(out, '.vite/manifest.json'), 'utf8')) as Record<
    string,
    ManifestChunk
  >
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(out, file)), { recursive: true })
    writeFileSync(join(out, file), text)
  }
  const kept = (template.match(HEAD)?.[0] ?? '')
    .split('\n')
    .filter((line) =>
      /rel="(icon|apple-touch-icon|manifest)"|theme-color|og:(type|site_name)|twitter:card/.test(line),
    )
    .join('\n')

  const all = await pages()
  for (const page of all) {
    const address = `${SITE}/${page.path}`
    const { files, styles } = firstFiles(manifest, page.first)
    const head = [
      `<title>${clean(page.title)}</title>`,
      `<meta name="description" content="${clean(page.description)}" />`,
      `<link rel="canonical" href="${address}" />`,
      page.text && `<link rel="alternate" type="text/markdown" href="${SITE}/${page.text}" />`,
      kept.trim(),
      `<meta property="og:title" content="${clean(page.title)}" />`,
      `<meta property="og:description" content="${clean(page.description)}" />`,
      `<meta property="og:url" content="${address}" />`,
      // 960 by 600 and made for this page. The general one follows for whoever cannot read webp.
      page.picture &&
        `<meta property="og:image" content="${SITE}/${page.picture}" />\n    <meta property="og:image:type" content="image/webp" />\n    <meta property="og:image:width" content="960" />\n    <meta property="og:image:height" content="600" />`,
      `<meta property="og:image" content="${SITE}/og.png" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
      ...[...styles]
        .filter((f) => !template.includes(f))
        .map((f) => `<link rel="stylesheet" href="${base}${f}" />`),
      ...[...files]
        .filter((f) => !template.includes(f))
        .map((f) => `<link rel="modulepreload" crossorigin href="${base}${f}" />`),
    ]
    const inside = await draw(page.at, base)
    const html = template
      .replace(HEAD, () => `${head.filter(Boolean).join('\n    ')}\n    `)
      .replace(ROOT, () => ROOT.replace('><', () => `>${inside}<`))
    write(`${page.at || 'index'}.html`, html)
    // There is also a folder with this name, and some servers look there first.
    if (all.some((p) => page.at && p.at.startsWith(`${page.at}/`))) write(`${page.at}/index.html`, html)
  }

  // Addresses that nobody should find in a search: the bare demos inside the frames, and what is not there at all.
  const bare = template.replace(HEAD, (head) => `<meta name="robots" content="noindex" />\n    ${head}`)
  for (const { at } of all) if (at.startsWith('parts/')) write(at.replace('parts/', 'bench/') + '.html', bare)
  write('404.html', bare)
  for (const [file, text] of await texts()) write(file, text)
  return all.length
}
