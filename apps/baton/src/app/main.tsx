import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/spline-sans-mono'
import 'virtual:theme.css'
import '../styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, Link, RouterProvider } from 'react-router'
import { LinkProvider } from '@/lib/app-link'
import { IssuePage } from './issue-page'
import { Mine, NotThere, TeamIssues, ViewPage } from './pages/lists'
import { Shell } from './shell'

const RouterLink = ({ href = '', ...props }: React.ComponentProps<'a'>) => <Link to={href} {...props} />

const router = createHashRouter([
  {
    element: (
      <LinkProvider component={RouterLink} navigate={(href) => router.navigate(href)}>
        <Shell />
      </LinkProvider>
    ),
    children: [
      { index: true, element: <TeamIssues /> },
      { path: 'mine/:tab?', element: <Mine /> },
      { path: 'team/:team/:tab?', element: <TeamIssues /> },
      { path: 'view/:id', element: <ViewPage /> },
      { path: 'issue/:id', element: <IssuePage /> },
      { path: '*', element: <NotThere /> },
    ],
  },
])

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
