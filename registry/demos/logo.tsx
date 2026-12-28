import { Button } from '@/components/ui/button'
import { Logo } from '@/components/ui/logo'

const keyline = (
  <svg viewBox="0 0 90 80" fill="currentColor" aria-hidden="true">
    <path d="M0 4h24v23.51A40 40 0 0 1 89.83 11.27L24 40 89.83 68.73A40 40 0 0 1 24 52.49V76H0z" />
  </svg>
)

/** Oriel rents out daylight studios. The mark is an arched window. */
const oriel = (
  <svg viewBox="0 0 68 80" fill="currentColor" aria-hidden="true">
    <path d="M0 34A34 34 0 0 1 30 .24V46H0zM38 .24A34 34 0 0 1 68 34V46H38zM0 54H30V80H0zM38 54H68V80H38z" />
  </svg>
)

/** Sorrel keeps family recipes. The mark is two leaves on one stem. */
const sorrel = (
  <svg viewBox="0 0 80 80" fill="currentColor" aria-hidden="true">
    <path d="M0 26H4A33 33 0 0 1 37 59V80H33A33 33 0 0 1 0 47zM80 0H76A33 33 0 0 0 43 33V80H47A33 33 0 0 0 80 47z" />
  </svg>
)

/** Three products. Each mark takes the brand colour, each name the text colour. */
export function Names() {
  return (
    <div className="flex flex-wrap items-center gap-x-14 gap-y-8">
      <Logo mark={keyline} name="Keyline" size="lg" />
      <Logo mark={oriel} name="Oriel" size="lg" />
      <Logo mark={sorrel} name="Sorrel" size="lg" />
    </div>
  )
}

/** In a site header the logo is the link home, so the link carries the name. */
export function InHeader() {
  return (
    <header className="flex w-full max-w-3xl items-center gap-8 border-border border-b py-4">
      <a href="#home" className="hit-area rounded-sm">
        <Logo mark={oriel} name="Oriel" />
      </a>
      <nav aria-label="Main" className="hidden gap-6 text-muted-foreground text-sm sm:flex">
        <a href="#studios" className="hover:text-foreground">
          Studios
        </a>
        <a href="#prices" className="hover:text-foreground">
          Prices
        </a>
      </nav>
      <Button size="sm" className="ml-auto">
        Book a studio
      </Button>
    </header>
  )
}

export function Sizes() {
  return (
    <div className="flex flex-col items-start gap-8">
      <Logo mark={keyline} name="Keyline" size="xl" />
      <Logo mark={keyline} name="Keyline" size="lg" />
      <Logo mark={keyline} name="Keyline" />
      <Logo mark={keyline} name="Keyline" size="sm" />
      <Logo mark={keyline} name="Keyline" markOnly />
    </div>
  )
}

/** On a coloured surface use the plain tone: mark and name both take the surface's text colour. */
export function OnColor() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <div className="grid h-40 place-items-center rounded-xl bg-brand text-brand-foreground">
        <Logo mark={sorrel} name="Sorrel" size="lg" tone="plain" />
      </div>
      <div className="grid h-40 place-items-center rounded-xl bg-foreground text-background">
        <Logo mark={keyline} name="Keyline" size="lg" tone="plain" />
      </div>
    </div>
  )
}
