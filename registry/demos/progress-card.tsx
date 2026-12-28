import { ProgressCard } from '@/components/blocks/progress-card'

/** Five weeks into a Python course. */
export function FiveWeeksIn() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <ProgressCard
        skills={[
          {
            can: 'read a bank file and add up what went to food',
            proof: { title: 'your budget script', href: '#budget' },
            when: 'last Thursday',
          },
          {
            can: 'split a long program into commands of your own',
            proof: { title: 'Dice game, second version', href: '#dice2' },
          },
          {
            can: 'look something up without searching a whole list',
            proof: { title: 'Phone book', href: '#phone' },
          },
          { can: 'repeat something until it is right', proof: { title: 'Dice game', href: '#dice' } },
          { can: 'ask a question and act on the answer', proof: { title: 'Ticket price', href: '#ticket' } },
        ]}
        allHref="#all"
        next={{
          will: 'draw that spending as a chart',
          left: '3 lessons and one exercise to go',
          title: 'Go on with Charts',
          href: '#charts',
        }}
      />
    </div>
  )
}

/** The first day, before anything is done. */
export function FirstDay() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <ProgressCard
        skills={[]}
        next={{
          will: 'make the computer say your name',
          left: 'One lesson, about 5 minutes',
          title: 'Begin lesson 1',
          href: '#1',
        }}
      />
    </div>
  )
}
