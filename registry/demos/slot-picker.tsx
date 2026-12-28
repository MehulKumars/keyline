import { useState } from 'react'
import { type Slot, SlotPicker } from '@/components/blocks/slot-picker'

const at = (day: string, ...times: string[]): Slot[] =>
  times.map((t) => ({ start: `2027-01-${day}T${t}:00+05:30` }))

const free: Slot[] = [
  ...at('07', '09:00', '11:00', '14:00', '16:00', '19:00'),
  ...at('08', '18:00'),
  ...at('09', '10:00', '12:00', '14:00'),
  ...at('12', '09:00', '19:00'),
  ...at('14', '11:00', '16:00', '18:00', '20:00'),
]

/** Days without a free time cannot be chosen. */
export function DarkroomTimes() {
  const [start, setStart] = useState<string | null>(free[2]?.start ?? null)
  return (
    <div className="mx-auto max-w-3xl">
      <SlotPicker
        title="When do you want to print?"
        slots={free}
        value={start}
        onValueChange={setStart}
        timeZone="Asia/Kolkata"
        place="Pune"
        length="3 hours each"
      />
    </div>
  )
}

/** Most visitors of this one are in another time zone, so both clocks are shown. */
export function LessonFarAway() {
  const [start, setStart] = useState<string | null>(null)
  return (
    <div className="mx-auto max-w-3xl">
      <SlotPicker
        slots={[
          { start: '2027-01-11T09:00:00+09:00', price: 900 },
          { start: '2027-01-11T17:30:00+09:00', price: 1200, note: 'With a second player' },
          { start: '2027-01-13T19:00:00+09:00', price: 900 },
        ]}
        value={start}
        onValueChange={setStart}
        timeZone="Asia/Tokyo"
        place="Kyoto"
        length="50 minutes each"
      />
    </div>
  )
}
