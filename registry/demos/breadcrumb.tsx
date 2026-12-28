import { Breadcrumb } from '@/components/ui/breadcrumb'

export function DeepFolder() {
  return (
    <Breadcrumb
      items={[
        { label: 'Files', href: '#files' },
        { label: 'Clients', href: '#clients' },
        { label: 'Harbour Trust', href: '#harbour' },
        { label: '2026', href: '#2026' },
        { label: 'Signage', href: '#signage' },
        { label: 'Final drawings for the east pier', href: '#final' },
      ]}
    />
  )
}

export function ShortPath() {
  return (
    <Breadcrumb
      items={[
        { label: 'Recipes', href: '#recipes' },
        { label: 'Bread', href: '#bread' },
        { label: 'Overnight dough', href: '#dough' },
      ]}
    />
  )
}
