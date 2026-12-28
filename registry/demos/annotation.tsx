import { Annotated, AnnotationMark } from '@/components/ui/annotation'
import { Prose } from '@/components/ui/prose'

export function LeaseInPlainWords() {
  return (
    <Annotated
      label="In plain words"
      className="max-w-4xl"
      notes={[
        {
          id: 'deposit',
          body: 'Two months of rent without heating. Ask for the number of the account it is kept in.',
        },
        {
          id: 'wear',
          body: 'Faded paint and small nail holes are normal use. You do not pay for those.',
        },
        {
          id: 'notice',
          body: 'If you write on 3 May, the last day is 31 August. A letter on 1 May would have saved you a month.',
        },
      ]}
    >
      <Prose>
        <h2>Deposit and notice</h2>
        <p>
          The tenant pays a deposit of <AnnotationMark note="deposit">two months’ net rent</AnnotationMark>{' '}
          before the keys are handed over. The landlord returns it within six weeks of the end of the lease,
          less the cost of damage that goes beyond <AnnotationMark note="wear">ordinary wear</AnnotationMark>.
        </p>
        <p>
          Either side may end the lease in writing. The notice period is{' '}
          <AnnotationMark note="notice">three full calendar months</AnnotationMark>, counted from the first
          day of the month after the letter arrives.
        </p>
        <p>The tenant leaves the flat empty and swept, and returns every key, including copies.</p>
      </Prose>
    </Annotated>
  )
}

export function FromAnEditor() {
  return (
    <Annotated
      label="Remarks"
      className="max-w-4xl"
      notes={[
        { id: 'year', author: 'Petra Novak', body: 'The museum says 1931. Can you check the plaque?' },
        { id: 'boats', author: 'Lin Wei', body: 'Lovely. Could this be the first sentence?' },
      ]}
    >
      <Prose>
        <p>
          The lighthouse was finished in <AnnotationMark note="year">1932</AnnotationMark> and never lit.{' '}
          <AnnotationMark note="boats">By then the boats had stopped coming</AnnotationMark>, and the keeper
          spent his first winter painting the stairs.
        </p>
      </Prose>
    </Annotated>
  )
}
