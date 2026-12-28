import { type AlgorithmItem, AlgorithmView } from '@/components/blocks/algorithm-view'

const row = (values: number[]): AlgorithmItem[] => values.map((value) => ({ id: `n${value}`, value }))
const sorted = row([3, 8, 12, 19, 27, 34, 41, 56])

/** Halving a sorted row until the number is found. */
export function FindingANumber() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <AlgorithmView
        title="Where is 34?"
        start={1}
        steps={[
          {
            items: sorted,
            pointers: { low: 0, high: 7 },
            say: 'The numbers are in order. 34 is somewhere between low and high, which is still everywhere.',
          },
          {
            items: sorted,
            pointers: { low: 0, mid: 3, high: 7 },
            look: [3],
            say: 'Look in the middle first. 19 is smaller than 34.',
          },
          {
            items: sorted,
            pointers: { low: 4, high: 7 },
            out: [0, 1, 2, 3],
            say: 'So 19 and all before it are out. One look, and half of the work is gone.',
          },
          {
            items: sorted,
            pointers: { low: 4, mid: 5, high: 7 },
            look: [5],
            out: [0, 1, 2, 3],
            say: 'The middle of what is left is place 5. It holds 34.',
          },
          {
            items: sorted,
            pointers: { mid: 5 },
            settled: [5],
            out: [0, 1, 2, 3, 4, 6, 7],
            say: 'Found after two looks. One by one, it would have taken six.',
          },
        ]}
      />
    </div>
  )
}

/** Two values change places by moving, not by changing colour. */
export function SortingBySwaps() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <AlgorithmView
        title="Smallest to the front"
        start={2}
        steps={[
          {
            items: row([7, 4, 9, 2, 5]),
            pointers: { place: 0, smallest: 0 },
            look: [0],
            say: 'We fill place 0 first. Until we know better, 7 counts as the smallest.',
          },
          {
            items: row([7, 4, 9, 2, 5]),
            pointers: { place: 0, smallest: 3 },
            look: [0, 3],
            say: 'After looking at all of them, the smallest is 2, at place 3.',
          },
          {
            items: row([2, 4, 9, 7, 5]),
            pointers: { place: 0, smallest: 0 },
            settled: [0],
            say: '2 and 7 trade places. Place 0 is done and nobody has to look at it again.',
          },
          {
            items: row([2, 4, 9, 7, 5]),
            pointers: { place: 1, smallest: 1 },
            settled: [0, 1],
            say: 'From place 1 on, 4 is the smallest, and it already stands there.',
          },
          {
            items: row([2, 4, 9, 7, 5]),
            pointers: { place: 2, smallest: 4 },
            look: [2, 4],
            settled: [0, 1],
            say: 'From place 2 on, 5 is the smallest.',
          },
          {
            items: row([2, 4, 5, 7, 9]),
            pointers: { place: 2, smallest: 2 },
            settled: [0, 1, 2],
            say: '5 and 9 trade places.',
          },
          {
            items: row([2, 4, 5, 7, 9]),
            settled: [0, 1, 2, 3, 4],
            say: 'The last two are in order as well. The whole row is sorted.',
          },
        ]}
      />
    </div>
  )
}
