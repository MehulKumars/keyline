import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { check, passed, report } from '../../check/src/index.ts'
import { findPlaywright, look, openBrowser, report as reportLook } from '../../look/src/index.ts'
import type { Data, Part, Project, Recipe } from './data.ts'
import { findParts, rankRecipes, rankThemes, words } from './find.ts'

const SOURCE = 'MehulKumars/kulfi-ui'
/** The most a plan may say, in characters. About 1,500 tokens. */
const PLAN = 6000
const KINDS = ['ui', 'motion', 'background', 'illustration', 'block', 'page', 'hook', 'lib'] as const

const say = (text: string) => ({ content: [{ type: 'text' as const, text }] })
const sorry = (text: string) => ({ ...say(text), isError: true })
const bullets = (items: string[]) => items.map((i) => `- ${i}`).join('\n')
const fence = (code: string, lang = 'tsx') => `\`\`\`${lang}\n${code.trim()}\n\`\`\``
const install = (name: string) => `npx shadcn@latest add ${SOURCE}/${name}`
const line = (p: Part) => `- ${p.name} (${p.kind}): ${p.summary}`

export function createServer(data: Data): McpServer {
  const byName = new Map(data.parts.map((p) => [p.name, p]))
  const server = new McpServer(
    { name: 'kulfi', version: '0.1.0' },
    {
      instructions: `Kulfi UI is a design system and React parts library (${data.parts.length} parts, ${data.themes.length} themes). When building interface: plan_page for a new project or page, find_parts before writing any component, get_part for how to use it, check_code when done, and fix what it reports. If nothing fits, build from Kulfi UI's tokens and say so.`,
    },
  )
  const annotations = { readOnlyHint: true, openWorldHint: false }

  server.registerTool(
    'find_parts',
    {
      title: 'Find parts',
      description:
        'Search Kulfi UI for a component, page section, animation or background by what it should do, in plain words ("pick one of a few options", "confirm before deleting"). Use before writing any interface element. Says so when nothing fits.',
      inputSchema: {
        query: z.string().min(1).describe('What the thing should do, or its name'),
        kind: z.enum(KINDS).optional().describe('Only this kind. block = page section, page = whole screen'),
        limit: z.number().int().min(1).max(30).default(6).describe('How many to list'),
      },
      annotations,
    },
    ({ query, kind, limit }) => {
      const { matches, fits } = findParts(data.parts, query, kind)
      if (!fits) {
        const near = matches.slice(0, 3)
        return say(
          [
            `Nothing in Kulfi UI fits "${query}"${kind ? ` among kind ${kind}` : ''}.`,
            near.length
              ? `The nearest, which are probably not it:\n${near.map((m) => line(m.part)).join('\n')}`
              : '',
            'Build it from the tokens in the same style (get_rules), and say that you did.',
          ]
            .filter(Boolean)
            .join('\n\n'),
        )
      }
      // Far weaker matches are noise.
      const good = matches.filter((m) => m.score >= (matches[0]?.score ?? 0) * 0.25)
      const more = good.length - limit
      return say(
        `${good
          .slice(0, limit)
          .map(({ part: p }) => `${line(p)}\n  Use when: ${p.useWhen[0]}\n  Not when: ${p.avoidWhen[0]}`)
          .join(
            '\n',
          )}${more > 0 ? `\n\n${more} more. Ask with a higher limit.` : ''}\n\nNext: get_part with the name.`,
      )
    },
  )

  server.registerTool(
    'get_part',
    {
      title: 'Get a part',
      description:
        'How to use one part: when to use it, rules, the install command, what it needs, and working example code. Ask with show "code" for the source of the part itself.',
      inputSchema: {
        name: z.string().describe('Name from find_parts, such as "dialog"'),
        show: z
          .enum(['usage', 'code', 'all'])
          .default('usage')
          .describe('usage = guidance and examples, code = the source, all = both'),
      },
      annotations,
    },
    ({ name, show }) => {
      // People also ask for DropdownMenu, DialogContent or components/ui/button.tsx.
      const last = name
        .trim()
        .replace(/^.*\//, '')
        .replace(/\.tsx?$/, '')
      const key = last
        .replace(/([a-z\d])([A-Z])/g, '$1-$2')
        .toLowerCase()
        .replace(/[\s_]+/g, '-')
      const p = byName.get(key) ?? data.parts.find((x) => x.exports.includes(last))
      if (!p) {
        const near = findParts(data.parts, name.replaceAll('-', ' ')).matches.slice(0, 4)
        return sorry(
          `There is no part called "${name}". ${near.length ? `Did you mean:\n${near.map((m) => line(m.part)).join('\n')}` : 'Search with find_parts.'}`,
        )
      }
      const out = [`# ${p.title} (${p.kind})\n${p.summary}`]
      if (show !== 'code') {
        out.push(`Use when:\n${bullets(p.useWhen)}`, `Not when:\n${bullets(p.avoidWhen)}`)
        if (p.rules?.length) out.push(`Rules:\n${bullets(p.rules)}`)
      }
      out.push(
        [
          `Install: ${install(p.name)}`,
          `Exports: ${p.exports.join(', ')}`,
          p.props ? `Props (besides className, children and what the element takes):\n${p.props}` : '',
          p.needs.length ? `Brings along: ${p.needs.join(', ')}` : '',
          p.packages.length ? `Packages: ${p.packages.join(', ')}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      )
      if (p.kind === 'page') {
        const sample = p.exports.find((e) => /[a-z]Content$/.test(e))
        out.push(
          sample
            ? `This page is filled with an invented product. Copy the object ${sample} from its file, put your own text and data in all of it, and pass it as content={...}.`
            : 'This page is filled with an invented product. After installing, open its file and replace the text and data at the top, then the sample drawings and links. At the end, search the file for the sample name: it must be gone.',
        )
      }
      if (show !== 'code' && p.demo) {
        const code = data.files[p.demo] ?? ''
        const also = [...code.matchAll(/^(?:import|\}) .*?from '@\/(?:components\/\w+|lib)\/([\w-]+)'/gm)]
          .map((m) => m[1] as string)
          .filter((n) => n !== p.name && !p.needs.includes(n))
        const parts = also.filter((n) => byName.has(n))
        const samples = also.filter((n) => !byName.has(n))
        out.push(
          `Examples:\n${fence(code)}`,
          parts.length ? `The examples also use: ${parts.join(', ')}. Add them too, or leave them out.` : '',
          samples.length
            ? `Sample drawings of Kulfi UI, used in the examples: ${samples.join(', ')}. Put your own pictures there.`
            : '',
        )
      }
      if (show === 'usage') out.push('For the source of the part, ask again with show "code".')
      else
        for (const f of [p.source, ...(p.files ?? []).map((x) => `registry/${x}`)])
          out.push(`${f.replace('registry/', '')}\n${fence(data.files[f] ?? '')}`)
      return say(out.filter(Boolean).join('\n\n'))
    },
  )

  server.registerTool(
    'list_themes',
    {
      title: 'List themes',
      description:
        'The Kulfi UI themes, with what each is good for and not for. Choose from where the product is used, not from taste. One theme per product.',
      inputSchema: {
        product: z
          .string()
          .optional()
          .describe('What is being built and for whom. Puts the likely ones first'),
      },
      annotations,
    },
    ({ product }) =>
      say(
        `${(product ? rankThemes(data.themes, product) : data.themes)
          .map(
            (t) =>
              `- ${t.id}: ${t.look}\n  Good for: ${t.goodFor}\n  Not for: ${t.notFor}\n  Drawn for ${t.leads} first. Both modes exist.`,
          )
          .join('\n')}\n\nNext: get_theme with the id.`,
      ),
  )

  server.registerTool(
    'get_theme',
    {
      title: 'Get a theme',
      description:
        'One theme: colour values in light and dark, sizes and fonts (format "values"), a CSS file for projects without Tailwind (format "css"), or a DESIGN.md with values and rules for design tools and other agents (format "design.md"). With Tailwind, run the install command.',
      inputSchema: {
        theme: z.string().describe('Theme id from list_themes'),
        format: z.enum(['values', 'css', 'design.md']).default('values'),
        mode: z.enum(['light', 'dark', 'both']).default('both').describe('For format "values"'),
      },
      annotations,
    },
    ({ theme, format, mode }) => {
      const t = data.themes.find(
        (x) =>
          x.id ===
          theme
            .trim()
            .toLowerCase()
            .replace(/^theme-/, ''),
      )
      if (!t)
        return sorry(`There is no theme "${theme}". There are: ${data.themes.map((x) => x.id).join(', ')}.`)
      const fonts = `Fonts: npm install ${t.fonts.join(' ')}, then import each one next to the theme.`
      const all = `With Tailwind 4 and a components.json, this installs everything: ${install(`theme-${t.id}`)}`
      if (format === 'design.md')
        return say(
          `Save this as DESIGN.md in the root of the project.\n\n${fence(`${t.head}\n${data.design.replace(/^# .*\n+/, '')}`, 'md')}`,
        )
      if (format === 'css')
        return say(
          `${all}\n\nWithout Tailwind, use this file. Dark mode is class="dark" on <html>.\n${fonts}\n\n${fence(t.css, 'css')}`,
        )
      const modes = mode === 'both' ? (['light', 'dark'] as const) : [mode]
      return say(
        [
          `# ${t.title}\n${t.look}`,
          all,
          `Colours (${modes.join(', then ')}). In Tailwind write bg-<name> or text-<name>, in CSS var(--<name>). The values are for places without CSS.\n${Object.keys(
            t.light,
          )
            .map((k) => `${k}: ${modes.map((m) => t[m][k] ?? '-').join(' ')}`)
            .join('\n')}`,
          `Sizes in px: ${Object.entries(t.px)
            .map(([k, v]) => `${k} ${Number(v.toFixed(2))}`)
            .join(', ')}`,
          fonts,
          'For the CSS file, ask with format "css".',
        ].join('\n\n'),
      )
    },
  )

  server.registerTool(
    'plan_page',
    {
      title: 'Plan a page or a project',
      description:
        'Before building or restyling anything: the recipe for a whole project (web app, shop, game site, docs and more) or a single screen. Gives the questions to settle first, parts in order, a theme, what to leave out and which states get forgotten. Material for a decision, not a finished layout.',
      inputSchema: {
        page: z
          .string()
          .min(1)
          .describe(
            'What it is and what it is about, such as "launch site for a horror game", "settings of a phone app" or "restyle my landing page"',
          ),
        audience: z.string().optional().describe('Who it is for and what they came to do'),
      },
      annotations,
    },
    ({ page, audience }) => {
      // Whole projects stand first, so a single screen wins only when it fits better.
      const ranked = rankRecipes<Project | Recipe>([...data.projects, ...data.recipes], page)
      const best = ranked[0]
      if (!best) {
        const { matches, fits } = findParts(data.parts, page)
        return say(
          [
            `There is no recipe for "${page}".\nFor projects: ${data.projects.map((r) => r.title).join('; ')}.\nFor single screens: ${data.recipes.map((r) => r.title).join('; ')}.`,
            'Take the nearest one for its questions, or settle these first: who is looking, what they came to do, and what they must see first.',
            fits
              ? `Parts that may help:\n${matches
                  .slice(0, 5)
                  .map((m) => line(m.part))
                  .join('\n')}`
              : '',
          ]
            .filter(Boolean)
            .join('\n\n'),
        )
      }
      const r = best.recipe
      // "Settings screen of a phone app" is two kinds of page at once. The second one has to add something.
      const also = ranked.find(
        (m) => m.score > 1 && m.recipe.title !== r.title && m.hits.some((w) => !best.hits.includes(w)),
      )?.recipe
      // "Restyle" and "project" say nothing about where the thing is used.
      const subject =
        'theme' in r
          ? words(page)
              .filter((w) => !best.hits.includes(w))
              .join(' ')
          : `${page} ${r.title}`
      const themes = rankThemes(data.themes, `${subject} ${audience ?? ''}`, true).slice(0, 2)
      // A recipe chose its theme knowing the whole project. The search only knows the words.
      const id = [r, also].map((x) => x && 'theme' in x && x.theme).find(Boolean)
      const own = data.themes.filter((t) => t.id === id)
      const { found, missing } = partsOf(also ? [r, also] : [r])
      const start = 'theme' in r && r.start ? `Start with get_part "${r.start}". ` : ''
      const answer = (list: (parts: Part[]) => string) =>
        [
          `# ${r.title}\n${audience ? `For: ${audience}` : 'You did not say who it is for. Settle that before anything else.'}`,
          r.body,
          also ? `## It is also: ${also.title}\n\n${orderOf(also)}` : '',
          `${start}Parts to consider, with get_part before you use one. Take what serves the order above, not all of them:\n${list(found)}`,
          missing.length
            ? `Kulfi UI has nothing for: ${missing.join(', ')}. Build those from tokens if needed.`
            : '',
          `Themes to consider:\n${(own.length ? own : themes)
            .map((t) => `- ${t.id}: ${t.goodFor} Not for: ${t.notFor}`)
            .join('\n')}`,
          'If the request does not answer the questions, choose an answer, build, and tell the person what you assumed.',
        ]
          .filter(Boolean)
          .join('\n\n')
      // A plan is read before the work starts, so it must not fill the reader's memory.
      const sizes = lists.map(answer)
      return say(sizes.find((text) => text.length <= PLAN) ?? (sizes.at(-1) as string))
    },
  )

  /** The same parts in fewer and fewer words. */
  const lists: ((parts: Part[]) => string)[] = [
    (parts) => parts.map(line).join('\n'),
    (parts) => parts.map((p) => `- ${p.name}: ${sentence(p)}`).join('\n'),
    (parts) => parts.map((p) => `- ${p.name}: ${sentence(p).split(/[:,(.]/)[0]}`).join('\n'),
    (parts) => parts.map((p) => p.name).join(', '),
  ]
  function sentence(p: Part) {
    return /^.*?[.!?](?= |$)/.exec(p.summary)?.[0] ?? p.summary
  }

  /** Of the second recipe, only what comes in which order. */
  function orderOf(r: Project | Recipe) {
    const from = 'theme' in r ? /^## (?:Parts|Steps)/m : /^Order:/m
    const until = 'theme' in r ? /^## Leave out/m : /^Avoid:/m
    const rest = r.body.slice(r.body.search(from))
    return rest.slice(0, rest.search(until)).replace(/^## /, '').trim()
  }

  /** A project recipe names its parts itself. One for a screen only says what to look for. */
  function partsOf(recipes: (Project | Recipe)[]) {
    const found = new Set<Part>()
    const missing: string[] = []
    for (const r of recipes) {
      if ('theme' in r) {
        for (const name of r.parts) {
          const p = byName.get(name)
          if (p) found.add(p)
        }
        continue
      }
      for (const q of r.lookFor) {
        const { matches, fits } = findParts(data.parts, q)
        if (!fits) missing.push(q)
        // A second one only when it is nearly as good.
        else
          for (const m of matches.slice(0, 2)) if (m.score > (matches[0]?.score ?? 0) * 0.6) found.add(m.part)
      }
    }
    return { found: [...found], missing }
  }

  const sections = data.design.split(/^(?=## )/m)
  const titleOf = (s: string) => /^## (.*)$/m.exec(s)?.[1] ?? ''
  const titles = sections.map(titleOf).filter(Boolean).join(', ')
  server.registerTool(
    'get_rules',
    {
      title: 'Get the design rules',
      description: `The Kulfi UI design rules. Read all of them once before the first page, or one section: ${titles}.`,
      inputSchema: { section: z.string().optional().describe('Part of a section title, such as "colors"') },
      annotations,
    },
    ({ section }) => {
      if (!section) return say(data.design)
      const hit = sections.find((s) => titleOf(s).toLowerCase().includes(section.trim().toLowerCase()))
      return hit ? say(hit.trim()) : sorry(`There is no section "${section}". Sections: ${titles}.`)
    },
  )

  const own = data.parts.filter((p) => p.kind === 'ui').map((p) => p.name)
  server.registerTool(
    'check_code',
    {
      title: 'Check code',
      description:
        'Finds what breaks the design rules or looks machine-made, with what to do instead. If you can run commands, run the check-design script of the project instead: it reads the files itself, so you do not have to send them. Use this tool when you cannot, one file at a time. Fix, and run it again.',
      inputSchema: {
        code: z.string().max(400_000).describe('The whole file'),
        file: z
          .string()
          .default('page.tsx')
          .describe('File name. Its ending says how to read it: tsx, jsx, astro, html, css, vue or svelte'),
      },
      annotations,
    },
    ({ code, file }) => {
      if (!/[<{]/.test(code))
        return sorry(
          'That is not the content of an interface file. Pass the whole text of the file as code, not its path.',
        )
      const result = check(code, file, { parts: own })
      const shown = result.findings.slice(0, 30)
      const rest = result.findings.length - shown.length
      return say(
        `${passed([result]) ? 'Passes.' : 'Does not pass.'}\n\n${report([{ ...result, findings: shown }])}${rest > 0 ? `\n${rest} more. Fix these first and check again.` : ''}`,
      )
    },
  )

  server.registerTool(
    'look_at_page',
    {
      title: 'Look at a page',
      description:
        'Opens a running page on a phone and a desk, in light and dark, and tells what code cannot: text cut off or covered, dead or nameless controls, pale colours, empty areas, wrong totals, controls that are missing. With pictures. Use it on every page you build, fix, and use it again. Needs Playwright in the project.',
      inputSchema: {
        address: z.string().describe('Where the page runs, such as http://localhost:5173/orders'),
        expect: z
          .array(z.string())
          .default([])
          .describe('Names of the controls people need on this page: ["Add order", "Filter by day"]'),
        press: z
          .array(z.string())
          .default([])
          .describe('Pressed first, one after the other, to look at a menu, a dialog or another tab'),
        pictures: z
          .enum(['first', 'all', 'none'])
          .default('first')
          .describe('first = the top of the page at each size, all = the whole page'),
      },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    },
    async ({ address, expect, press, pictures }) => {
      const url = /^\w+:\/\//.test(address) ? address : `http://${address}`
      if (!/^(https?|file):/.test(url)) return sorry('Give an address that begins with http, https or file.')
      const chromium = await findPlaywright()
      if (!chromium)
        return sorry(
          'Playwright is not in this project. Run npm install -D @playwright/test and npx playwright install chromium, then try again.',
        )
      try {
        const browser = await openBrowser(chromium)
        try {
          const out = pictures === 'none' ? false : mkdtempSync(join(tmpdir(), 'kulfi-look-'))
          const seen = await look(browser, url, { widths: [390, 1440], expect, press, out, format: 'jpeg' })
          const shown = seen.pictures.filter(
            (p) => pictures === 'all' || (/-(light|dark)(-1)?\.jpg$/.test(p) && !p.includes('-marked')),
          )
          const text = [
            seen.passed ? 'Nothing is measurably wrong.' : 'Some things are wrong.',
            reportLook(seen.findings),
            seen.first.length
              ? `Seen first: ${seen.first.join(', then ')}. Is that what people came for?`
              : '',
            ...seen.notes,
            shown.length ? 'Look at the pictures below as the person who came for something.' : '',
          ]
          return {
            content: [
              { type: 'text' as const, text: text.filter(Boolean).join('\n\n') },
              ...shown.map((p) => ({
                type: 'image' as const,
                data: readFileSync(p).toString('base64'),
                mimeType: 'image/jpeg',
              })),
            ],
          }
        } finally {
          await browser.close()
        }
      } catch (e) {
        return sorry(`${address} could not be opened: ${(e as Error).message.split('\n')[0]}`)
      }
    },
  )

  return server
}

export async function start(data: Data) {
  await createServer(data).connect(new StdioServerTransport())
}
