import { useState } from 'react'
import { Calendar, type DateRange } from '@/components/ui/calendar'

/** Nights in a homestay: pick the first day, then the last. */
export function Stay() {
  const [stay, setStay] = useState<DateRange | null>({
    from: new Date(2027, 0, 13),
    to: new Date(2027, 0, 17),
  })
  return (
    <Calendar mode="range" value={stay} onValueChange={setStay} isDateDisabled={(d) => d.getDay() === 2} />
  )
}

export function SundayFirst() {
  return <Calendar weekStartsOn={0} defaultValue={new Date(2027, 2, 9)} />
}
