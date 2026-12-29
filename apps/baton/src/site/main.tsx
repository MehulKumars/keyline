import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/spline-sans-mono'
import 'virtual:theme-site.css'
import '../styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Home } from './home'
import { News } from './news'
import { Prices } from './prices'
import { Frame } from './site-frame'

// Each page is its own small HTML file, so the address says which one to draw.
const page = location.pathname
  .replace(/index\.html$/, '')
  .split('/')
  .filter(Boolean)
  .at(-1)

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <Frame page={page === 'prices' || page === 'news' ? page : 'home'}>
      {page === 'prices' ? <Prices /> : page === 'news' ? <News /> : <Home />}
    </Frame>
  </StrictMode>,
)
