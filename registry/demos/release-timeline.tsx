import { ReleaseTimeline } from '@/components/blocks/release-timeline'

/** What is out, what is being made, and what comes later without a promise. */
export function PuzzleGame() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <ReleaseTimeline
        title="Signal Box, so far"
        milestones={[
          {
            when: 'May 2026',
            title: 'Early access',
            text: 'Forty stations and a level editor.',
            state: 'done',
          },
          {
            when: 'October 2026',
            title: 'Night trains',
            text: 'Fog, lamps, and drivers who fall asleep.',
            state: 'done',
          },
          {
            when: 'Now',
            title: 'Steam workshop',
            text: 'Share stations and play those of others.',
            state: 'now',
          },
          {
            when: 'When it is ready',
            title: 'Version 1.0',
            text: 'A last station with every lever at once.',
            state: 'next',
          },
        ]}
      />
    </div>
  )
}
