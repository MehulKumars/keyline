import { Route, Routes } from 'react-router'
import { devlog } from './content'
import { Devlog } from './pages/devlog'
import { EntryPage } from './pages/entry'
import { Home } from './pages/home'
import { Missing } from './pages/missing'
import { Press } from './pages/press'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/press" element={<Press />} />
      <Route path="/devlog" element={<Devlog />} />
      {devlog.entries.map((entry) => (
        <Route key={entry.slug} path={`/devlog/${entry.slug}`} element={<EntryPage entry={entry} />} />
      ))}
      <Route path="*" element={<Missing />} />
    </Routes>
  )
}
