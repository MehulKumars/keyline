import { ScrollInk } from '@/components/motion/scroll-ink'

/** Scroll slowly. The sentence keeps pace with you. */
export function WhyWeStarted() {
  return (
    <section className="w-full max-w-3xl py-16">
      <ScrollInk className="type-display text-3xl leading-snug sm:text-4xl">
        My grandmother repaired radios at the kitchen table for forty years and never threw one away. We do
        the same with washing machines: we find the one part that is broken, we make it if nobody sells it,
        and we write down how, so that the next person does not need us.
      </ScrollInk>
    </section>
  )
}
