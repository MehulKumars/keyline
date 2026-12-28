import { Rating, RatingValue } from '@/components/ui/rating'

export function AfterASession() {
  return (
    <div className="grid justify-items-start gap-1">
      <p className="font-medium text-sm">How was the sound in room C?</p>
      <Rating
        label="Sound in room C"
        defaultValue={4}
        words={['Unusable', 'Poor', 'Fine', 'Good', 'Excellent']}
      />
    </div>
  )
}

/** Half steps are for reading only. */
export function InAList() {
  return (
    <ul className="grid w-full max-w-sm divide-y divide-border border-y text-sm">
      {[
        { name: 'Room A, upright piano', value: 4.5 },
        { name: 'Room B, small kit', value: 3 },
        { name: 'Room C, full kit', value: 2.5 },
      ].map((room) => (
        <li key={room.name} className="flex items-center justify-between gap-4 py-2.5">
          {room.name}
          <span className="flex items-center gap-2 tabular-nums">
            <RatingValue value={room.value} />
            <span aria-hidden>{room.value.toFixed(1)}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
