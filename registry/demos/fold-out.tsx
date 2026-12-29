import { FoldOut } from '@/components/motion/fold-out'

const DAYS = [
  {
    day: 'Friday',
    acts: [
      ['18:00', 'Doors and soup'],
      ['19:30', 'Trio Halden'],
      ['21:00', 'Aino and the Ferrymen'],
      ['23:00', 'Records until two'],
    ],
  },
  {
    day: 'Saturday',
    acts: [
      ['11:00', 'Songs for children'],
      ['16:00', 'Brass in the courtyard'],
      ['20:00', 'Sol Ferrer'],
      ['22:00', 'The Long Table'],
    ],
  },
]

/** A programme you take out of your pocket. On a phone it opens downwards. */
export function FestivalProgramme() {
  return (
    <FoldOut unfolds openLabel="Open the programme" closeLabel="Fold it up">
      <div className="grid h-full content-between bg-brand p-5 text-brand-foreground">
        <p className="type-display text-4xl leading-none">Barn songs</p>
        <p className="font-medium text-sm">
          Two evenings in Vik
          <br />5 and 6 September
        </p>
      </div>
      {DAYS.map(({ day, acts }) => (
        <div key={day} className="h-full p-5">
          <h3 className="mb-4 font-semibold text-lg">{day}</h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 text-sm">
            {acts.map(([time, act]) => (
              <div key={time} className="contents">
                <dt className="text-muted-foreground tabular-nums">{time}</dt>
                <dd>{act}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      <div className="grid h-full content-between bg-sunken p-5">
        <div className="grid gap-2">
          <h3 className="font-semibold text-lg">Getting there</h3>
          <p className="text-sm">
            Bus 42 stops at the church. The last one back leaves at 0:20, and we ring a bell ten minutes
            before.
          </p>
        </div>
        <p className="text-muted-foreground text-sm">Bring a cup. We have soup, bread and coffee.</p>
      </div>
    </FoldOut>
  )
}
