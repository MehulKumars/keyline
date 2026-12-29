import { type PartLine, parts, shelves } from './catalog'

/** Hooks and helpers come along with the parts that need them. Nobody looks for them, so they are not counted. */
export const seen = parts.filter((p) => p.kind !== 'hook' && p.kind !== 'lib')

export interface Group {
  name: string
  parts: PartLine[]
}
export interface Chapter {
  id: string
  title: string
  /** As in "all 36 …". */
  many: string
  /** One sentence under the title. */
  line: string
  count: number
  groups: Group[]
  /** Where the parts page has the same things, with a description each. */
  more: string
}

const groupsOf = (kind: string, want: (group: string) => boolean = () => true): Group[] =>
  (shelves.find((s) => s.kind === kind)?.groups ?? [])
    .filter((g) => want(g.group))
    .map((g) => ({ name: g.group, parts: g.parts }))

const chapter = (
  id: string,
  title: string,
  line: string,
  more: string,
  groups: Group[],
  many = title.toLowerCase(),
): Chapter => ({
  id,
  title,
  many,
  line,
  more,
  groups,
  count: groups.reduce((sum, g) => sum + g.parts.length, 0),
})

/** The front page in order: small things first, then what is made of them. Together they hold every part once. */
export const chapters = [
  chapter(
    'components',
    'Components',
    'Buttons, forms, menus and tables. All of them work with the keyboard, on a phone and in the dark.',
    'ui',
    groupsOf('ui', (g) => g !== 'Charts'),
  ),
  chapter(
    'charts',
    'Charts',
    'They label themselves, read out their numbers and take their colours from the theme.',
    'ui-charts',
    groupsOf('ui', (g) => g === 'Charts'),
  ),
  chapter(
    'motion',
    'Motion',
    'Movement that shows what changed, and a few moments from the print shop. Everything here can be played again.',
    'motion',
    groupsOf('motion'),
    'motion parts',
  ),
  chapter(
    'sections',
    'Sections',
    'The larger pieces of a site or an app, from a header to a whole inbox.',
    'block',
    groupsOf('block'),
  ),
  chapter(
    'pages',
    'Pages',
    'Finished pages for shops, courses, games, phones and tools. Swap the words and the pictures.',
    'page',
    groupsOf('page'),
  ),
  chapter(
    'drawings',
    'Drawings',
    'Backgrounds and small scenes, drawn in code. They change colour with the theme and need no image files.',
    'illustration',
    [
      ...groupsOf('background').map((g) => ({ ...g, name: g.name === 'Drawn' ? 'Backgrounds' : g.name })),
      ...groupsOf('illustration'),
    ],
  ),
] as const satisfies readonly Chapter[]

export type ChapterId = 'components' | 'charts' | 'motion' | 'sections' | 'pages' | 'drawings'
export const chapterById = (id: ChapterId) => chapters.find((c) => c.id === id) as Chapter
export const picture = (name: string) => `${import.meta.env.BASE_URL}pictures/${name}.webp`
