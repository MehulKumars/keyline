import { themes } from '@tokens/themes'
import { nameFor, type PartLine } from './catalog'
import { seen } from './chapters'
import type { Guide } from './guides'
import { parse, plain } from './markdown'

/** Where the site is published. Search engines and link previews need whole addresses. */
export const SITE = 'https://mehulkumars.github.io/kulfi-ui'

/** The words in the browser tab and in a search result, where only the first sixty letters are seen. */
export const titleFor = {
  home: `Kulfi UI: ${seen.length} React parts in ${themes.length} flavours`,
  parts: 'All React parts | Kulfi UI',
  part: (part: PartLine) => `${nameFor(part)} for React | Kulfi UI`,
  themes: 'Ten flavours | Kulfi UI',
  editor: 'Theme editor | Kulfi UI',
  guide: (guide: Guide) => `${guide.title} | Kulfi UI`,
  missing: 'Not found | Kulfi UI',
}

/** Whole sentences, as many as a search result has room for. */
export function shorten(text: string, most = 170) {
  if (text.length <= most) return text
  const whole = text.slice(0, most).match(/^.*[.?!](?=\s)/s)?.[0]
  return whole ?? `${text.slice(0, most).replace(/\s+\S*$/, '')}…`
}

/** What a guide is about: its first paragraph. */
export function aboutGuide(source: string) {
  const first = parse(source).find((b) => b.kind === 'text')
  return shorten(first?.kind === 'text' ? plain(first.parts) : '')
}
