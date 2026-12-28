'use client'

import { Survey, type SurveyQuestion } from '@/components/blocks/survey'

const wait = (ms: number) => new Promise<undefined>((done) => setTimeout(() => done(undefined), ms))

const pool: SurveyQuestion[] = [
  {
    id: 'when',
    type: 'one',
    ask: 'When do you mostly swim?',
    required: true,
    options: [
      { value: 'early', label: 'Before work', description: '6:00 to 8:30' },
      { value: 'day', label: 'During the day', description: '8:30 to 16:00' },
      { value: 'evening', label: 'In the evening', description: '16:00 to 21:30' },
      { value: 'weekend', label: 'Only at weekends' },
    ],
  },
  {
    id: 'crowd',
    type: 'scale',
    ask: 'How easy is it to find a lane with space?',
    from: 1,
    to: 5,
    low: 'I often turn back',
    high: 'Always space',
    required: true,
  },
  {
    id: 'change',
    type: 'many',
    ask: 'What should we change first?',
    help: 'Choose up to two. We have money for about two of these this year.',
    most: 2,
    options: [
      { value: 'open', label: 'Open at 5:30 on weekdays' },
      { value: 'slow', label: 'A second slow lane' },
      { value: 'lockers', label: 'Lockers that lock' },
      { value: 'warm', label: 'Warmer showers' },
    ],
  },
  {
    id: 'else',
    type: 'text',
    ask: 'What did we forget to ask?',
    limit: 600,
  },
]

/** Someone comes back to a survey they saved: it opens at the first question without an answer. */
export function PoolSurvey() {
  return (
    <Survey
      className="mx-auto max-w-lg py-4"
      questions={pool}
      saved={{ when: 'early', crowd: '2' }}
      onSave={() => wait(700)}
      onSend={() => wait(900)}
      thanks="Nadia and the pool team read every answer. What we change is on the board by the entrance from 1 March."
    />
  )
}

/** Three short questions on one page, after a repair. */
export function AfterARepair() {
  return (
    <Survey
      layout="page"
      className="mx-auto max-w-xl py-4"
      questions={[
        {
          id: 'fixed',
          type: 'one',
          ask: 'Does your bike ride as it should?',
          required: true,
          options: [
            { value: 'yes', label: 'Yes' },
            { value: 'nearly', label: 'Nearly, something is still off' },
            { value: 'no', label: 'No' },
          ],
        },
        {
          id: 'again',
          type: 'scale',
          ask: 'Would you send a friend to us?',
          from: 0,
          to: 10,
          low: 'No',
          high: 'Yes, today',
          required: true,
        },
        {
          id: 'more',
          type: 'text',
          ask: 'Anything we should know?',
          placeholder: 'The rear brake still squeaks',
        },
      ]}
      onSend={() => wait(900)}
      sendLabel="Send to the workshop"
      thanks="If something is still off, Dana calls you within a day."
    />
  )
}
