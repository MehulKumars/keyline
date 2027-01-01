'use client'

import { type ComponentProps, createContext, type ElementType, type ReactNode, use } from 'react'

interface Links {
  /** Takes `href` like `a` does. */
  component: ElementType
  navigate: (href: string) => void
}

const LinkContext = /* @__PURE__ */ createContext<Links>({
  component: 'a',
  navigate: (href) => location.assign(href),
})

/** Put this once around the app, so that every part opens pages with the router and does not reload. */
export function LinkProvider({
  component = 'a',
  navigate = (href) => location.assign(href),
  children,
}: {
  /** The router's link, such as `next/link`. */
  component?: ElementType
  /** For places that are not links, such as a search result. In Next: `router.push`. */
  navigate?: (href: string) => void
  children: ReactNode
}) {
  return <LinkContext value={{ component, navigate }}>{children}</LinkContext>
}

export const useLinks = () => use(LinkContext)

/** Other sites, mail and phone addresses, and places on this page are the browser's job. */
const BROWSER = /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i

/** An `a` that goes through the router when a LinkProvider names one. */
export function AppLink(props: ComponentProps<'a'>) {
  const { component: RouterLink } = useLinks()
  const plain = !props.href || props.download !== undefined || BROWSER.test(props.href)
  return plain ? <a {...props} /> : <RouterLink {...props} />
}
