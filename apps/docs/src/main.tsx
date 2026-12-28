import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Shell } from './shell'
import './fonts'
import './index.css'

const Bench = lazy(() => import('./bench').then((m) => ({ default: m.Bench })))
const PartsPage = lazy(() => import('./pages/parts'))
const PartPage = lazy(() => import('./pages/part'))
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
          <Route index element={<Navigate to="/parts" replace />} />
          <Route path="/parts" element={<PartsPage />} />
          <Route path="/parts/:name" element={<PartPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
