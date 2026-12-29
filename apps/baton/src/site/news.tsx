import { ChangelogEntry } from '@/components/blocks/changelog-entry'

export function News() {
  return (
    <div className="mx-auto w-full max-w-[var(--page-width)] px-4 pt-14 pb-24 sm:px-6 sm:pt-20">
      <h1 className="type-display pb-12 text-4xl sm:text-5xl">What is new</h1>
      <ChangelogEntry
        className="max-w-none"
        version="1.0"
        date="29 December 2026"
        dateTime="2026-12-29"
        title="The first version"
        changes={[
          {
            kind: 'added',
            items: [
              'Lists and boards with filters, saved views, and a panel beside the list',
              'The trail: every pair of hands an issue went through, and for how long',
              'Passing on with a word about what is left',
              'Inbox and new work, both made to be emptied with the keyboard',
              'Cycles with a burn-up chart, projects with milestones and updates, and a roadmap that can be dragged',
              'Ctrl K for everything, more than forty shortcuts, and a sheet that lists them',
              'Undo for the last forty changes',
              'CSV files in and out',
            ],
          },
        ]}
      />
    </div>
  )
}
