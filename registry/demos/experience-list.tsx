import { ExperienceList } from '@/components/blocks/experience-list'

/** Three jobs, with what came out of each. */
export function Jobs() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <ExperienceList
        title="Where I have worked"
        items={[
          {
            period: '2024 to now',
            role: 'Developer',
            place: 'on my own',
            summary: 'Small planning tools for culture houses, sports halls and one lifeboat station.',
          },
          {
            period: '2021 to 2024',
            role: 'Front-end developer',
            place: 'a timetable company in Bergen',
            href: '#timetables',
            points: [
              'Rebuilt the stop page, the one people open standing in the rain',
              'Wrote the part that keeps working when the phone has no signal',
            ],
          },
          { period: '2018 to 2021', role: 'Web developer', place: 'the city library' },
        ]}
      />
    </div>
  )
}
