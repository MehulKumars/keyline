import { ShopFrontScene } from '@/components/illustrations/shop-front-scene'

const hours = [
  ['Tuesday to Friday', '10:00 to 19:00'],
  ['Saturday', '9:00 to 14:00'],
  ['Sunday and Monday', 'Closed'],
]

/** The head of a small shop’s page, in the evening. */
export function OpeningHours() {
  return (
    <section className="w-full max-w-3xl">
      <ShopFrontScene title="A small shop at evening, with light in the window and a bicycle outside" />
      <h1 className="type-display mt-8 text-4xl">Open until seven</h1>
      <p className="mt-3 max-w-[52ch] text-muted-foreground">
        Paper, ink and repaired pens on the corner of Mill Lane. Ring the bell if the light is still on.
      </p>
      <dl className="mt-6 max-w-sm divide-y border-y text-sm">
        {hours.map(([day, time]) => (
          <div key={day} className="flex justify-between gap-4 py-2.5">
            <dt>{day}</dt>
            <dd className="text-muted-foreground tabular-nums">{time}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
