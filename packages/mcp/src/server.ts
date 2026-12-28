import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { check, passed, report } from '../../check/src/index.ts'
import type { Data, Part } from './data.ts'
import { findParts, rankThemes, words } from './find.ts'

const SOURCE = 'MehulKumars/keyline'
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
    { name: 'keyline', version: '0.1.0' },
    {
      instructions: `Keyline is a design system and React parts library (${data.parts.length} parts, ${data.themes.length} themes). When building interface: plan_page for a new page, find_parts before writing any component, get_part for how to use it, check_code when done, and fix what it reports. If nothing fits, build from Keyline's tokens and say so.`,
    },
  )
  const annotations = { readOnlyHint: true, openWorldHint: false }

  server.registerTool(
    'find_parts',
    {
      title: 'Find parts',
      description:
        'Search Keyline for a component, page section, animation or background by what it should do, in plain words ("pick one of a few options", "confirm before deleting"). Use before writing any interface element. Says so when nothing fits.',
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
            `Nothing in Keyline fits "${query}"${kind ? ` among kind ${kind}` : ''}.`,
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
      const key = name.trim().toLowerCase().replace(/^.*\//, '').replace(/\s+/g, '-')
      const p = byName.get(key)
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
      if (show !== 'code' && p.demo) out.push(`Examples:\n${fence(data.files[p.demo] ?? '')}`)
      if (show === 'usage') out.push('For the source of the part, ask again with show "code".')
      else
        for (const f of [p.source, ...(p.files ?? []).map((x) => `registry/${x}`)])
          out.push(`${f.replace('registry/', '')}\n${fence(data.files[f] ?? '')}`)
      return say(out.join('\n\n'))
    },
  )

  server.registerTool(
    'list_themes',
    {
      title: 'List themes',
      description:
        'The Keyline themes, with what each is good for and not for. Choose from where the product is used, not from taste. One theme per product.',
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
        'One theme: colour values in light and dark, sizes and fonts (format "values"), or the CSS file to paste (format "css"). The CSS works with or without Tailwind.',
      inputSchema: {
        theme: z.string().describe('Theme id from list_themes'),
        format: z.enum(['values', 'css']).default('values'),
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
      const fonts = `Fonts: npm install ${t.fonts.join(' ')}`
      const all = `With Tailwind 4 and a components.json, this installs everything: ${install(`theme-${t.id}`)}`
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
      title: 'Plan a page',
      description:
        'Before building a page or screen: the questions to settle first, what should come first on it, and which Keyline blocks, parts and themes could serve. It gives material for a decision, not a finished layout.',
      inputSchema: {
        page: z.string().min(1).describe('Kind of page, such as "landing page", "dashboard", "settings"'),
        audience: z.string().optional().describe('Who it is for and what they came to do'),
      },
      annotations,
    },
    ({ page, audience }) => {
      const asked = words(page)
      const plain = page.toLowerCase()
      const best = data.recipes
        .map((r) => {
          const names = [r.title, ...r.words]
          const own = words(names.join(' '))
          const phrases = names.filter((w) => plain.includes(w.toLowerCase())).length
          return { r, score: asked.filter((w) => own.includes(w)).length + phrases * 2 }
        })
        .sort((a, b) => b.score - a.score)[0]
      if (!best?.score) {
        const { matches, fits } = findParts(data.parts, page)
        return say(
          [
            `There is no recipe for "${page}". Recipes: ${data.recipes.map((r) => r.title).join(', ')}.`,
            'Settle first: who is looking, what they came to do, and what they must see first.',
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
      const { r } = best
      const blocks = new Set<Part>()
      const parts = new Set<Part>()
      const missing: string[] = []
      for (const q of r.lookFor) {
        const { matches, fits } = findParts(data.parts, q)
        if (!fits) missing.push(q)
        // A second one only when it is nearly as good.
        else
          for (const { part } of matches.slice(0, 2).filter((m) => m.score > (matches[0]?.score ?? 0) * 0.6))
            (part.kind === 'block' || part.kind === 'page' ? blocks : parts).add(part)
      }
      const themes = rankThemes(data.themes, `${page} ${audience ?? ''} ${r.title}`).slice(0, 2)
      return say(
        [
          `# ${r.title}\n${audience ? `For: ${audience}` : 'You did not say who it is for. Settle that before anything else.'}`,
          r.body,
          blocks.size
            ? `Blocks to consider. Take what serves the order above, not all of them:\n${[...blocks].map(line).join('\n')}`
            : '',
          parts.size ? `Parts to consider:\n${[...parts].map(line).join('\n')}` : '',
          missing.length
            ? `Keyline has nothing for: ${missing.join(', ')}. Build those from tokens if needed.`
            : '',
          `Themes to consider:\n${themes.map((t) => `- ${t.id}: ${t.goodFor} Not for: ${t.notFor}`).join('\n')}`,
          'If the request does not answer the questions, choose an answer, build, and tell the person what you assumed.',
        ]
          .filter(Boolean)
          .join('\n\n'),
      )
    },
  )

  const sections = data.design.split(/^(?=## )/m)
  const titleOf = (s: string) => /^## (.*)$/m.exec(s)?.[1] ?? ''
  const titles = sections.map(titleOf).filter(Boolean).join(', ')
  server.registerTool(
    'get_rules',
    {
      title: 'Get the design rules',
      description: `The Keyline design rules. Read all of them once before the first page, or one section: ${titles}.`,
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
        'Finds what breaks the design rules or looks machine-made in code you wrote, with what to do instead. Run it on every interface file before you finish, fix, and run it again.',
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
      const result = check(code, file, { parts: own })
      const shown = result.findings.slice(0, 30)
      const rest = result.findings.length - shown.length
      return say(
        `${passed([result]) ? 'Passes.' : 'Does not pass.'}\n\n${report([{ ...result, findings: shown }])}${rest > 0 ? `\n${rest} more. Fix these first and check again.` : ''}`,
      )
    },
  )

  return server
}

export async function start(data: Data) {
  await createServer(data).connect(new StdioServerTransport())
}
