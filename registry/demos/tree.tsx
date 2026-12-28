import { Tree } from '@/components/ui/tree'

const files = [
  {
    id: 'src',
    name: 'src',
    children: [
      {
        id: 'routes',
        name: 'routes',
        children: [
          { id: 'home', name: 'home.tsx' },
          { id: 'orders', name: 'orders.$orderId.invoice-download.server.tsx' },
        ],
      },
      { id: 'app', name: 'app.tsx' },
      { id: 'styles', name: 'styles.css' },
    ],
  },
  { id: 'public', name: 'public', children: [] },
  { id: 'pkg', name: 'package.json' },
]

export function ProjectFiles() {
  return (
    <Tree
      className="max-w-64"
      label="Project files"
      items={files}
      defaultExpanded={['src', 'routes']}
      defaultSelected="app"
    />
  )
}
