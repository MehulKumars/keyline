import { type ComponentProps, type ReactNode, useEffect } from 'react'
import { BrowserRouter, Link, useLocation, useNavigate } from 'react-router'
import { LinkProvider } from '@/lib/app-link'

const PageLink = ({ href = '/', ...props }: ComponentProps<'a'>) => <Link to={href} {...props} />

function Pages({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()

  // A new page starts at its top, a link to a section starts there.
  useEffect(() => {
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (target) target.scrollIntoView()
    else if (pathname) window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <LinkProvider component={PageLink} navigate={navigate}>
      {children}
    </LinkProvider>
  )
}

/** Every link in a Kulfi UI part changes the page without loading the site again. */
export function Router({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <Pages>{children}</Pages>
    </BrowserRouter>
  )
}
