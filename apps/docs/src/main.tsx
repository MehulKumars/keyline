import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Shell } from './shell'
import './fonts'
import './index.css'

const Bench = lazy(() => import('./bench').then((m) => ({ default: m.Bench })))
const Home = lazy(() => import('./pages/home'))
const PartsPage = lazy(() => import('./pages/parts'))
const PartPage = lazy(() => import('./pages/part'))
const ThemesPage = lazy(() => import('./pages/themes'))
const EditorPage = lazy(() => import('./pages/editor'))
const GuidePage = lazy(() => import('./pages/guide'))
const NotFound = lazy(() => import('./pages/not-found'))

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route
          path="/bench/*"
          element={
            <Suspense fallback={null}>
              <Bench />
            </Suspense>
          }
        />
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="/parts" element={<PartsPage />} />
          <Route path="/parts/:name" element={<PartPage />} />
          <Route path="/themes" element={<ThemesPage />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/guides" element={<GuidePage />} />
          <Route path="/guides/:slug" element={<GuidePage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
