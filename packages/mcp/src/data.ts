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
}

export interface Recipe {
  title: string
  /** Other words people use for this page. */
  words: string[]
  /** What to search the catalog for. */
  lookFor: string[]
  body: string
}

export interface Data {
  themes: Theme[]
  parts: Part[]
  recipes: Recipe[]
  design: string
  /** Part and demo sources, by path. */
  files: Record<string, string>
}
