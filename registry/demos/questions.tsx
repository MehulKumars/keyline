import { Questions } from '@/components/blocks/questions'
import { Link } from '@/components/ui/link'

const contact = (
  <p>
    Something else? Write to <Link href="mailto:hello@example.com">hello@example.com</Link>. Two people read
    it, and you get an answer within a working day.
  </p>
)

export function TidePlanner() {
  return (
    <Questions
      title="Before you trust it with your boat"
      contact={contact}
      items={[
        {
          question: 'Where do the tide tables come from?',
          answer:
            'From the national hydrographic offices of the countries it covers. The source and the date are printed under every curve. Weather can move a real tide by half a metre, so keep some water in hand.',
        },
        {
          question: 'Does it work without a signal?',
          answer:
            'Yes. Tables, depths and your plans are on the phone for two years ahead. Only the weather needs a connection.',
        },
        {
          question: 'Can I use it instead of a chart?',
          answer: 'No. It plans times, not a course. Carry a chart or a plotter as you do now.',
        },
        {
          question: 'My harbour is not on the list',
          answer:
            'Send its name and the depth of the bar. A new harbour takes about a week, because someone checks it against the pilot book.',
        },
        {
          question: 'What happens if I stop paying?',
          answer: 'You keep the harbours you already saved, with the tables up to the end of that year.',
        },
      ]}
    />
  )
}

export function AllOpen() {
  return (
    <Questions
      open
      title="About the repair"
      contact="Or come to the slip. Someone is there on weekdays from eight."
      items={[
        {
          question: 'How long does it take?',
          answer: 'A plank takes a week, a new keel most of a winter. We say which it is after the visit.',
        },
        { question: 'Can I watch?', answer: 'Yes, and you can hold the other end of the plank.' },
        {
          question: 'Do you work on fibreglass?',
          answer: 'No. Ask at the yard on the other side of the river, they are good.',
        },
      ]}
    />
  )
}
