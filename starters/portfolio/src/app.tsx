import { Route, Routes } from 'react-router'
import { projects } from './content'
import { Contact } from './pages/contact'
import { Home } from './pages/home'
import { Missing } from './pages/missing'
import { ProjectPage } from './pages/project'
import { Resume } from './pages/resume'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {projects.map((p) => (
        <Route key={p.slug} path={`/work/${p.slug}`} element={<ProjectPage project={p} />} />
      ))}
      <Route path="/resume" element={<Resume />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="*" element={<Missing />} />
    </Routes>
  )
}
