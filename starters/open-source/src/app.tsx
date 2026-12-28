import { type MouseEvent, useEffect } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router'
import { docs } from './content'
import { Changelog } from './pages/changelog'
import { Docs } from './pages/docs'
import { Home } from './pages/home'
import { Missing } from './pages/missing'

export function App() {
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()

  // A new page starts at its top, a link to a section starts there.
  useEffect(() => {
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (target) target.scrollIntoView()
    else if (pathname) window.scrollTo(0, 0)
  }, [pathname, hash])

  /** The parts use plain links. Those that stay on this site change the page without loading it again. */
  const follow = (e: MouseEvent) => {
    const link = (e.target as Element).closest('a')
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return
    if (link.origin !== location.origin || link.target || link.hasAttribute('download')) return
    e.preventDefault()
    navigate(link.pathname + link.search + link.hash)
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: Enter on a link is a click too
    <div onClick={follow}>
      <Routes>
        <Route path="/" element={<Home />} />
        {docs
          .flatMap((group) => group.pages)
          .map((page) => (
            <Route key={page.href} path={page.href} element={<Docs page={page} />} />
          ))}
        <Route path="/changelog" element={<Changelog />} />
        <Route path="*" element={<Missing />} />
      </Routes>
    </div>
  )
}
