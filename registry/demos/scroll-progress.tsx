import { useRef } from 'react'
import { ScrollProgress } from '@/components/motion/scroll-progress'

export function LongArticle() {
  const box = useRef<HTMLElement>(null)
  return (
    <div className="panel relative w-full max-w-lg overflow-clip">
      <ScrollProgress container={box} className="absolute" />
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable with the keyboard */}
      <section ref={box} aria-label="Article" tabIndex={0} className="relative h-72 overflow-y-auto p-6">
        <article className="grid max-w-[60ch] gap-4">
          <h3 className="type-display text-2xl">How a tide table is made</h3>
          <p>
            A harbour does not follow the moon alone. The shape of the bay, the depth of the channel and the
            wind all push high water earlier or later, and every port has its own habit.
          </p>
          <p>
            So the first step is to listen. A gauge on the pier writes down the height of the water every six
            minutes for at least a month, better a year. That curve looks like noise, but it is a sum of about
            forty steady rhythms.
          </p>
          <p>
            Each rhythm has a cause: the moon going round, the sun, the tilt of the orbit, the shallows near
            the river mouth. Once you know how strong each one is at this pier, you can add them up again for
            any day in the future.
          </p>
          <p>
            What nobody can print is the weather. A strong onshore wind can hold the water in for an hour.
            That is why the table says predicted, and why the harbour master still looks out of the window.
          </p>
        </article>
      </section>
    </div>
  )
}
