import { ElasticType } from '@/components/motion/elastic-type'

/** Move over the letters. They get heavier and nothing else on the page moves. */
export function FootballHeadline() {
  return (
    <section className="grid w-full max-w-3xl gap-4">
      <ElasticType as="h2" className="type-display text-6xl leading-none sm:text-8xl">
        Second half
      </ElasticType>
      <p className="max-w-[48ch] text-muted-foreground">
        Eleven stories about clubs that nearly closed and did not. A new one every Thursday until June.
      </p>
    </section>
  )
}

/** Turned round: heavy at rest and light under the pointer. */
export function LightUnderneath() {
  return (
    <ElasticType
      weights={[800, 300]}
      reach={1.2}
      className="type-display text-5xl text-brand-text sm:text-7xl"
    >
      Hangar 7
    </ElasticType>
  )
}
