/** Guides are the markdown files of the repository. A new file in docs/ shows up by itself. */
const docs = import.meta.glob<string>(['../../../../docs/*.md', '!**/plan.md', '!**/product.md'], {
  query: '?raw',
  import: 'default',
})
const root = import.meta.glob<string>('../../../../DESIGN.md', { query: '?raw', import: 'default' })

export interface Guide {
  slug: string
  title: string
  /** Path from the root of the repository. */
  path: string
  load: () => Promise<string>
}

/** The order to read them in. A file that is not named here goes at the end of the last group. */
const ORDER = {
  Start: ['getting-started', 'with-an-ai', 'choose-a-theme', 'theming', 'without-react'],
  'Learn to design': ['layout', 'type', 'colour', 'motion', 'forms', 'writing', 'not-slop'],
  Reference: ['design', 'building-parts'],
}
const NAMES: Record<string, string> = {
  design: 'Design rules',
  'without-react': 'Without React',
  'with-an-ai': 'With an AI',
}
const nameOf = (slug: string) => {
  const words = slug.replaceAll('-', ' ')
  return NAMES[slug] ?? words[0]?.toUpperCase() + words.slice(1)
}

const found: Guide[] = Object.entries({ ...docs, ...root })
  .map(([key, load]) => {
    const path = key.replace('../../../../', '')
    const slug = (path.split('/').pop() as string).replace('.md', '').toLowerCase()
    return { slug, title: nameOf(slug), path, load }
  })
  .sort((a, b) => a.title.localeCompare(b.title))

const named = Object.values(ORDER).flat()
export const guideGroups = Object.entries(ORDER).map(([title, slugs], i, all) => ({
  title,
  guides: [
    ...slugs.flatMap((slug) => found.filter((g) => g.slug === slug)),
    ...(i === all.length - 1 ? found.filter((g) => !named.includes(g.slug)) : []),
  ],
}))
export const guides: Guide[] = guideGroups.flatMap((g) => g.guides)

export const guideFor = (path: string) => guides.find((g) => g.path === path || g.path === `docs/${path}`)

const texts = new Map<string, Promise<string>>()
export function loadGuide(guide: Guide) {
  if (!texts.has(guide.slug)) texts.set(guide.slug, guide.load())
  return texts.get(guide.slug) as Promise<string>
}
