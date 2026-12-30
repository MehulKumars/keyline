import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './app'
import './fonts'
import './index.css'

const root = document.getElementById('root') as HTMLElement
const app = (
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// A published page arrives finished and is only brought to life. The dev server and 404.html start empty.
if (root.childElementCount) hydrateRoot(root, app)
else createRoot(root).render(app)
