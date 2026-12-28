import { Keylines } from '@/components/backgrounds/keylines'
import { Button } from '@/components/ui/button'

/** The construction stands on the side that is free, and the text has a calm side of its own. */
export function OpeningScreen() {
  return (
    <section className="relative isolate grid min-h-[34rem] content-center px-6 py-20 sm:px-12">
      <Keylines at={[76, 50]} size={400} calm="left" />
      <div className="grid max-w-[30rem] justify-items-start gap-5">
        <h2 className="type-display text-5xl">Icons that look the same size</h2>
        <p className="text-lg text-muted-foreground">
          Circle, square and both rectangles cover exactly the same area here. Draw every icon to one of the
          four and no icon in the row will look heavier than its neighbour.
        </p>
        <Button size="lg">Download the grid</Button>
      </div>
    </section>
  )
}

/** Around a square mark it finds the matching circle and rectangles. */
export function AroundAMark() {
  return (
    <div className="panel max-w-2xl overflow-clip">
      <Keylines density={3} className="h-80">
        <svg
          viewBox="0 0 96 96"
          className="size-28 rounded-xl bg-brand"
          role="img"
          aria-label="Tidebook logo"
        >
          <g fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-brand-foreground">
            <path d="M22 40q13-14 26 0t26 0M22 60q13-14 26 0t26 0" />
          </g>
        </svg>
      </Keylines>
    </div>
  )
}

/** Around anything else it follows the real edges and corners. */
export function AroundAButton() {
  return (
    <div className="panel max-w-2xl overflow-clip">
      <Keylines className="h-64" tone="brand">
        <span className="grid h-20 place-items-center rounded-2xl bg-primary px-12 font-medium text-2xl text-primary-foreground">
          Reserve a table
        </span>
      </Keylines>
    </div>
  )
}
