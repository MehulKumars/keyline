/** Everything the server knows. Collected by load.ts and written into the bundle. */
export interface Part {
  name: string
  title: string
  kind: string
  group: string
  summary: string
  useWhen: string[]
  avoidWhen: string[]
  rules?: string[]
  keywords: string[]
  files?: string[]
  source: string
  demo: string | null
  demos: string[]
  exports: string[]
  props?: string
  needs: string[]
  packages: string[]
}

export interface Theme {
  id: string
  title: string
  look: string
  goodFor: string
  notFor: string
  leads: string
  /** npm packages that hold its fonts. */
  fonts: string[]
  light: Record<string, string>
  dark: Record<string, string>
  /** Sizes in px. */
  px: Record<string, number>
  css: string
  /** Its values as the head of a DESIGN.md. The rules follow it. */
  head: string
}

export interface Recipe {
  title: string
  /** Other words people use for this page. */
  words: string[]
  /** What to search the catalog for. */
  lookFor: string[]
  body: string
}

/** A whole project, from docs/recipes: what to settle, parts in page order, what gets forgotten. */
export interface Project {
  title: string
  words: string[]
  /** Theme id, or empty when it depends on the project. */
  theme: string
  /** The part to start from, or empty when there is a project already. */
  start: string
  /** Every part the recipe tells you to use, in the order it names them. */
  parts: string[]
  body: string
}

export interface Data {
  themes: Theme[]
  parts: Part[]
  projects: Project[]
  /** Single screens, from the skill. */
  recipes: Recipe[]
  design: string
  /** Part and demo sources, by path. */
  files: Record<string, string>
}
