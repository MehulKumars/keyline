import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/spline-sans-mono'
import 'virtual:theme.css'
import '../styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, Link, RouterProvider } from 'react-router'
import { Spinner } from '@/components/ui/spinner'
import { LinkProvider } from '@/lib/app-link'
import { IssuePage } from './issue-page'
import { Cycle } from './pages/cycle'
import { Inbox } from './pages/inbox'
import { Mine, NotThere, TeamIssues, ViewPage } from './pages/lists'
import { ProjectPage, Projects, RoadmapPage } from './pages/projects'
import { Triage } from './pages/triage'
import { Views } from './pages/views'
import { Shell } from './shell'

const RouterLink = ({ href = '', ...props }: React.ComponentProps<'a'>) => <Link to={href} {...props} />

const router = createHashRouter([
  {
    element: (
      <LinkProvider component={RouterLink} navigate={(href) => router.navigate(href)}>
        <Shell />
      </LinkProvider>
    ),
    hydrateFallbackElement: <Spinner className="fixed inset-0 m-auto" />,
    children: [
      { index: true, element: <TeamIssues /> },
      { path: 'mine/:tab?', element: <Mine /> },
      { path: 'inbox', element: <Inbox /> },
      { path: 'team/:team/new', element: <Triage /> },
      { path: 'team/:team/cycle/:number?', element: <Cycle /> },
      { path: 'team/:team/:tab?', element: <TeamIssues /> },
      { path: 'projects', element: <Projects /> },
      { path: 'project/:id/:tab?', element: <ProjectPage /> },
      { path: 'roadmap', element: <RoadmapPage /> },
      { path: 'views', element: <Views /> },
      // The charts are the heaviest thing here, and few people start with them.
      { path: 'insights', lazy: async () => ({ Component: (await import('./pages/insights')).Insights }) },
      {
        path: 'settings/:tab?',
        lazy: async () => ({ Component: (await import('./pages/settings')).Settings }),
      },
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
