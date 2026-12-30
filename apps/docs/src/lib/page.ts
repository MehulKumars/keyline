/** What a page says about itself to a search engine, a chat that shows a preview, and an AI agent. */
export interface Head {
  title: string
  description: string
  /** What a chat shows beside a link. Without one it is the general one. */
  picture?: string
  /** The address people should be sent to, when this page has more than one. */
  path: string
  /** The same page as plain text. */
  text?: string
}

export interface Page extends Head {
  /** The address under the site, without a slash at the front. The front page is ''. */
  at: string
  /** Modules the browser will ask for first, so the page can tell it at once. */
  first: string[]
}

/** What src/server.tsx gives to pages.ts. */
export interface Server {
  SITE: string
  pages: () => Promise<Page[]>
  /** One page as HTML, with everything it waits for already in it. */
  draw: (at: string, base: string) => Promise<string>
  /** The files beside the pages, each with its address and its text. */
  texts: () => Promise<[string, string][]>
}
