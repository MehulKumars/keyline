/** What the setup carries into a project. Collected by build.ts and written into the bundle. */
export interface Kit {
  themes: {
    id: string
    title: string
    goodFor: string
    css: string
    /** Its colours, sizes and times as the head of a DESIGN.md. */
    design: string
    /** npm packages with their versions. */
    fonts: Record<string, string>
    /** What to @import for those fonts. */
    fontImports: string[]
    /** @font-face rules that point at ./fonts/<name>/, for projects that copy the files. */
    fontFaces: string
  }[]
  /** Source of registry/lib/app-link.tsx, which the provider for Next needs before any part is added. */
  appLink: string
  tailwind: string
  /** Base styles for Tailwind, and the part of them that works without it. */
  base: string
  plainBase: string
  /** The parts as ready classes, for projects without React and Tailwind. */
  classes: string
  /** The short index that every session sees, and the long list it points to. */
  index: string
  parts: string
  /** What to settle and what comes first, for each kind of page. */
  pages: string
  design: string
  check: string
  /** Opens a page, measures it and takes pictures. */
  look: string
  /** Plain script for <head> that sets light or dark before the page is drawn. */
  themeScript: string
}
