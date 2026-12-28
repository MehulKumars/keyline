import { ProjectIndex } from '@/components/blocks/project-index'
import { LedgerPicture, MarginPicture, RotaPicture, TrailPicture } from '@/components/pages/project-pictures'

/** Point at a name, or tab through them. */
export function FourProjects() {
  return (
    <div className="px-4 py-16 sm:px-6">
      <ProjectIndex
        title="Work"
        projects={[
          {
            name: 'Storgata 14',
            href: '#ledger',
            line: 'Shared costs for people who live together',
            note: '2026',
            media: <LedgerPicture />,
          },
          {
            name: 'Room Seven',
            href: '#rota',
            line: 'Books a rehearsal room for nine bands',
            note: '2025',
            media: <RotaPicture />,
          },
          {
            name: 'Switchback',
            href: '#trail',
            line: 'Trail runs planned by climb, not by distance',
            note: '2024',
            media: <TrailPicture />,
          },
          {
            name: 'Margin',
            href: '#margin',
            line: 'An editor where remarks stay beside the text',
            note: '2022',
            media: <MarginPicture />,
          },
        ]}
      />
    </div>
  )
}
