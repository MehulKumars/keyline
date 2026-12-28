import { Comparison } from '@/components/blocks/comparison'

export function AgainstPaper() {
  return (
    <Comparison
      title="What changes when the book is a screen"
      columns={['Oven List', 'Order book on paper', 'Shared spreadsheet']}
      rows={[
        {
          label: 'Taking an order',
          values: [
            'About 20 seconds, at the till',
            'About 20 seconds, if the book is there',
            'A minute, with clean hands',
          ],
        },
        { label: 'Two people at once', values: [true, false, true] },
        {
          label: 'Weights for the night shift',
          values: [
            'Added up for you',
            'Added up by hand at closing time',
            'If someone keeps the formula right',
          ],
        },
        {
          label: 'Weekly orders',
          values: ['Repeat until you stop them', 'Written out again every week', 'Copied and pasted'],
        },
        {
          label: 'When the internet is down',
          values: ['Keeps working, syncs later', 'Works', 'Read only at best'],
        },
        { label: 'Cost', values: ['£15 a month', 'A notebook', 'Free'] },
      ]}
      fair="With under ten orders a day, paper is quicker. Keep the notebook, and come back when two of you start writing in it."
    />
  )
}
