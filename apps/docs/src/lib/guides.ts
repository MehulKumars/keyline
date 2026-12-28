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

const FIRST: Record<string, string> = {
  'getting-started': 'Getting started',
  'without-react': 'Without React',
  theming: 'Theming',
  design: 'Design rules',
  'building-parts': 'Building parts',
}
const nameOf = (slug: string) => {
  const words = slug.replaceAll('-', ' ')
  return FIRST[slug] ?? words[0]?.toUpperCase() + words.slice(1)
}

export const guides: Guide[] = Object.entries({ ...docs, ...root })
  .map(([key, load]) => {
    const path = key.replace('../../../../', '')
    const slug = (path.split('/').pop() as string).replace('.md', '').toLowerCase()
    return { slug, title: nameOf(slug), path, load }
  })
  .sort((a, b) => {
    const order = Object.keys(FIRST)
    const at = (g: Guide) => (order.includes(g.slug) ? order.indexOf(g.slug) : order.length - 1.5)
    return at(a) - at(b) || a.title.localeCompare(b.title)
  })

export const guideFor = (path: string) => guides.find((g) => g.path === path || g.path === `docs/${path}`)

const texts = new Map<string, Promise<string>>()
export function loadGuide(guide: Guide) {
  if (!texts.has(guide.slug)) texts.set(guide.slug, guide.load())
  return texts.get(guide.slug) as Promise<string>
}
