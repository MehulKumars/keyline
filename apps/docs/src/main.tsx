import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Bench } from './bench'
import './fonts'
import './index.css'

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <Bench />
  </StrictMode>,
)
