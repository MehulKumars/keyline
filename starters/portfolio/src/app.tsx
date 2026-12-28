import { type MouseEvent, useEffect } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router'
import { projects } from './content'
import { Contact } from './pages/contact'
import { Home } from './pages/home'
import { Missing } from './pages/missing'
import { ProjectPage } from './pages/project'
import { Resume } from './pages/resume'

export function App() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (pathname) window.scrollTo(0, 0)
  }, [pathname])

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
        {projects.map((p) => (
          <Route key={p.slug} path={`/work/${p.slug}`} element={<ProjectPage project={p} />} />
        ))}
        <Route path="/resume" element={<Resume />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Missing />} />
      </Routes>
    </div>
  )
}
