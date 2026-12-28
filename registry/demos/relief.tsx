import { Relief } from '@/components/backgrounds/relief'
import { Button } from '@/components/ui/button'

/** The one loud surface of a page, near its end. The rings stay away from the words, on a phone below them. */
export function ClosingBand() {
  return (
    <section className="relative isolate overflow-clip rounded-2xl bg-brand px-6 pt-14 pb-60 text-brand-foreground sm:px-12 sm:py-24">
      <Relief
        tone="brand"
        at={[80, 50]}
        depth={0.45}
        className="max-sm:top-auto max-sm:h-56 max-sm:[mask-image:linear-gradient(transparent,black_40%)]"
      />
      <div className="grid max-w-sm justify-items-start gap-5">
        <h2 className="type-display text-4xl">Come and feel the paper</h2>
        <p>The sample box has 42 sheets, blind embossed and foiled. It is free, you only pay the post.</p>
        <Button variant="secondary" size="lg">
          Order the sample box
        </Button>
      </div>
    </section>
  )
}

/** The same press in three papers. */
export function Papers() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="relative isolate h-64 overflow-clip rounded-xl">
        <Relief at={[50, 50]} density={3} rings={8} depth={0.8} />
      </div>
      <div className="relative isolate h-64 overflow-clip rounded-xl">
        <Relief at={[0, 100]} tone="soft" density={1.3} rings={10} depth={0.8} />
      </div>
      <div className="relative isolate h-64 overflow-clip rounded-xl">
        <Relief at={[50, 50]} seed={2.12} density={1.6} rings={14} depth={0.6} />
      </div>
    </div>
  )
}
