import { StrictMode } from 'react'
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import { App } from './app'
import { loadCatalog, nameFor, type PartLine, parts } from './lib/catalog'
import { seen } from './lib/chapters'
import { guides, loadGuide } from './lib/guides'
import { aboutGuide, SITE, shorten, titleFor } from './lib/head'
import type { Head, Page } from './lib/page'
import { guideText, partText, siteIndex } from './lib/plain'
import { loadSource } from './lib/sources'

/** Every page of the site, written down once at build time by pages.ts. Nothing here runs in the browser. */

export { SITE }

/** Hooks and helpers have nothing to look at. */
const shown = new Set(seen.map((p) => p.name))

/** A search result has room for more than a short summary. */
const about = (part: PartLine) =>
  part.summary.length < 90
    ? `${part.summary} ${nameFor(part)} for React and Tailwind 4, free to copy into your project.`
    : shorten(part.summary)

export async function pages(): Promise<Page[]> {
  const page = (at: string, head: Omit<Head, 'path'>, first: string[], path = at): Page => ({
    at,
    path,
    first,
    ...head,
  })
  const guide = await Promise.all(
    guides.map(async (g) => ({
      slug: g.slug,
      head: {
        title: titleFor.guide(g),
        description: aboutGuide(await loadGuide(g)),
        text: `guides/${g.slug}.md`,
      },
      first: ['src/pages/guide.tsx'],
    })),
  )
  const start = guide[0] as (typeof guide)[number]
  return [
    page(
      '',
      {
        title: titleFor.home,
        description:
          'React components, charts, animations, sections and whole pages that change with the theme. Copy one into your project, or let an AI build with them. Free and open source.',
        text: 'llms.txt',
      },
      ['src/pages/home.tsx'],
    ),
    page(
      'parts',
      {
        title: titleFor.parts,
        description: `Every part in Kulfi UI with what it is for: components, motion, sections, pages, backgrounds and drawings for React and Tailwind 4.`,
        text: 'llms.txt',
      },
      ['src/pages/parts.tsx'],
    ),
    ...parts.map((p) =>
      page(
        `parts/${p.name}`,
        {
          title: titleFor.part(p),
          description: about(p),
          picture: shown.has(p.name) ? `pictures/${p.name}.webp` : undefined,
          text: `parts/${p.name}.md`,
        },
        ['src/pages/part.tsx', '../../catalog.json', `../../registry/demos/${p.name}.tsx`],
      ),
    ),
    page(
      'themes',
      {
        title: titleFor.themes,
        description:
          'Ten themes for React and Tailwind 4, each shown on the kind of product it was made for.',
      },
      ['src/pages/themes.tsx'],
    ),
    page(
      'editor',
      {
        title: titleFor.editor,
        description:
          'Make a theme from about twenty decisions and see it on real screens in light and dark. Take it with you as CSS, for Figma or as a DESIGN.md.',
      },
      ['src/pages/editor.tsx'],
    ),
    page('guides', start.head, start.first, `guides/${start.slug}`),
    ...guide.map((g) => page(`guides/${g.slug}`, g.head, g.first)),
  ]
}

/** One page as HTML, with everything it waits for already in it. */
export async function draw(at: string, base: string): Promise<string> {
  const faults: unknown[] = []
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <StaticRouter basename={base} location={base + at}>
        <App />
      </StaticRouter>
    </StrictMode>,
    {
      onError: (fault) => {
        faults.push(fault)
      },
      // Large pieces are otherwise sent after the page and moved into place by a script. Readers have none.
      progressiveChunkSize: Number.POSITIVE_INFINITY,
    },
  )
  let html = ''
  for await (const bit of prelude) html += bit
  if (faults.length) throw new Error(`/${at} cannot be drawn without a browser`, { cause: faults[0] })
  return html
}

/** The files beside the pages: each of them as plain text, the index for agents and the map for search engines. */
export async function texts(): Promise<[string, string][]> {
  const catalog = await loadCatalog()
  const guide = new Map(await Promise.all(guides.map(async (g) => [g.slug, await loadGuide(g)] as const)))
  const places = (await pages()).filter((p) => p.at === p.path)
  return [
    ...(await Promise.all(
      catalog.map(
        async (p) =>
          [`parts/${p.name}.md`, partText(p, p.demo ? await loadSource(p.demo) : '')] as [string, string],
      ),
    )),
    ...guides.map((g) => [`guides/${g.slug}.md`, guideText(guide.get(g.slug) ?? '')] as [string, string]),
    ['llms.txt', siteIndex((g) => aboutGuide(guide.get(g.slug) ?? ''))],
    [
      'sitemap.xml',
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${places
        .map((p) => `  <url><loc>${SITE}/${p.at}</loc></url>`)
        .join('\n')}\n</urlset>\n`,
    ],
  ]
}
