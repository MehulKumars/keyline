import { addCommand, kindTitle, type Part, partByName, REPO, repoUrl, shelves } from './catalog'
import { type Guide, guideFor, guideGroups } from './guides'
import { SITE } from './head'

/** The pages as markdown, for AI agents and for anybody who would rather read text. */

const raw = (path: string) => `https://raw.githubusercontent.com/${REPO}/main/${path}`
const list = (title: string, lines: string[] | undefined) =>
  lines?.length ? [`## ${title}`, lines.map((l) => `- ${l}`).join('\n')] : []

export function partText(part: Part, demo: string) {
  const needs = part.needs.map((n) => `[${partByName.get(n)?.title ?? n}](${SITE}/parts/${n}.md)`)
  return `${[
    `# ${part.title}`,
    part.summary,
    `${kindTitle(part.kind)}, ${part.group}. See it at work: ${SITE}/parts/${part.name}`,
    '## Add it',
    `\`\`\`bash\n${addCommand(part.name)}\n\`\`\``,
    ...list('Use it when', part.useWhen),
    ...list('Use something else when', part.avoidWhen),
    ...list('Rules', part.rules),
    '## What you get',
    [
      `- Import: \`${part.exports.join('`, `')}\``,
      part.props &&
        `- Props:\n${part.props
          .split('\n')
          .map((l) => `  - \`${l}\``)
          .join('\n')}`,
      needs.length > 0 && `- Comes with: ${needs.join(', ')}`,
      part.packages.length > 0 && `- Packages: \`${part.packages.join('`, `')}\``,
      `- Source: ${[part.source, ...(part.files ?? []).map((f) => `registry/${f}`)].map(raw).join(', ')}`,
    ]
      .filter(Boolean)
      .join('\n'),
    ...(demo ? ['## Example', `\`\`\`tsx\n${demo.trimEnd()}\n\`\`\``] : []),
  ].join('\n\n')}\n`
}

/** A guide as it stands in the repository, with links that also work away from there. */
export const guideText = (source: string) =>
  source.replace(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g, (_, to: string) => {
    const [path = '', hash] = to.replace(/^(\.\.?\/)+/, '').split('#')
    const guide = guideFor(path)
    const end = hash ? `#${hash}` : ''
    return `](${guide ? `${SITE}/guides/${guide.slug}.md` : repoUrl(path)}${end})`
  })

/** The way in for an AI agent: what there is, each with a line on what it is for. See llmstxt.org. */
export function siteIndex(about: (guide: Guide) => string) {
  return `${[
    '# Kulfi UI',
    `> A themeable design system and React parts library (React, Tailwind 4, Base UI, Motion). Every link below opens as plain text: what a part is for, when not to use it, its rules, its props and a working example.`,
    `- [Design rules](${SITE}/guides/design.md): read them before you build\n- [With an AI](${SITE}/guides/with-an-ai.md): how to set a project up and how to check the finished page\n- Install a part: \`${addCommand('NAME')}\``,
    ...guideGroups.flatMap((g) => [
      `## Guides: ${g.title}`,
      g.guides.map((one) => `- [${one.title}](${SITE}/guides/${one.slug}.md): ${about(one)}`).join('\n'),
    ]),
    ...shelves.flatMap((shelf) => [
      `## ${shelf.title}`,
      shelf.groups
        .flatMap((g) => g.parts.map((p) => `- [${p.title}](${SITE}/parts/${p.name}.md): ${p.summary}`))
        .join('\n'),
    ]),
  ].join('\n\n')}\n`
}
