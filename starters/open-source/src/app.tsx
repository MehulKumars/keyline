import { Route, Routes } from 'react-router'
import { docs } from './content'
import { Changelog } from './pages/changelog'
import { Docs } from './pages/docs'
import { Home } from './pages/home'
import { Missing } from './pages/missing'

export function App() {
  return (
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
  )
}
