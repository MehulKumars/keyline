import { Pricing } from '@/components/blocks/pricing'
import { Questions } from '@/components/blocks/questions'
import { SiteFooter } from '@/components/blocks/site-footer'
import { SiteHeader } from '@/components/blocks/site-header'
import { Button } from '@/components/ui/button'
import { Link } from '@/components/ui/link'

/** Replace with your own. Every price a customer can be asked to pay belongs on this page. */
const content = {
  name: 'Kiln Queue',
  links: [
    { label: 'Pricing', href: '/pricing', current: true },
    { label: 'Help', href: '/help' },
    { label: 'About', href: '/about' },
  ],
  title: 'A studio with one kiln pays nothing',
  intro:
    'Kiln Queue books shelf space in shared pottery kilns and works out what each member owes per firing. You pay when a second kiln arrives.',
  plans: {
    title: 'What you get for it',
    currency: 'EUR',
    yearlyNote: 'two months free',
    list: [
      {
        name: 'One kiln',
        suits: 'A shared studio or a class',
        monthly: 0,
        yearly: 0,
        action: 'Open a studio',
      },
      {
        name: 'Studio',
        suits: 'Two kilns or more, with members who pay per firing',
        monthly: 18,
        yearly: 180,
        action: 'Try Studio for 30 days',
      },
    ],
    rows: [
      { label: 'Kilns', values: ['1', 'As many as you have'] },
      { label: 'Members', values: ['Up to 25', 'No limit'] },
      { label: 'Shelf booking and firing calendar', values: [true, true] },
      { label: 'Firing log you can export', values: [true, true] },
      { label: 'Bills to members, per firing or per kilo', values: [false, true] },
      { label: 'Alert when a kiln stops climbing', values: [false, true] },
      { label: 'Answer to an email', values: ['Within 3 days', 'Next working day'] },
    ],
  },
  extras: {
    title: 'What the price leaves out',
    intro: 'Three things can still cost you money. None of them goes to us.',
    list: [
      {
        what: 'Card fees',
        why: 'When members pay you by card, the payment company keeps its share. Bank transfers have none.',
        who: 'Your payment company',
      },
      {
        what: 'A temperature sensor',
        why: 'Only for the alert when a kiln stops climbing. Any probe that can send to a web address works.',
        who: 'The shop you buy it from',
      },
      {
        what: 'VAT',
        why: 'Prices are shown without it. It is added at the rate of your country, or left out if you give a VAT number.',
        who: 'Your tax office',
      },
    ],
  },
  questions: [
    {
      question: 'Do I need a card to try it?',
      answer:
        'No. After 30 days the studio goes back to one kiln unless you choose to pay. Nothing is deleted.',
    },
    {
      question: 'What happens when I stop paying?',
      answer:
        'You keep every kiln and every log to read and export. New bookings work for the first kiln only, until you pay again.',
    },
    {
      question: 'Can I get my money back?',
      answer:
        'Yes, for the current month or year, within 30 days of paying. Write to us and say which studio.',
    },
    {
      question: 'How do I pay, and do I get an invoice?',
      answer:
        'By card or bank transfer. Each payment has a PDF invoice with your VAT number, sent the same day.',
    },
    {
      question: 'Will the price go up?',
      answer:
        'It may for new studios. Yours stays what it was on the day you started, for as long as you stay.',
    },
  ],
  contact: 'billing@example.com',
}

export function PricingPage() {
  const { plans, extras } = content
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteHeader
        logo={<span className="font-semibold text-lg">{content.name}</span>}
        homeLabel={`${content.name}, front page`}
        links={content.links}
        action={
          <Button variant="outline" render={<a href="/sign-in" />} nativeButton={false}>
            Sign in
          </Button>
        }
      />
      <main>
        <div className="mx-auto grid w-full max-w-[var(--page-width,72rem)] gap-x-16 gap-y-5 px-4 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
          <h1 className="type-display max-w-[14ch] text-balance text-5xl sm:text-6xl">{content.title}</h1>
          <p className="max-w-[46ch] text-lg text-muted-foreground">{content.intro}</p>
        </div>

        <Pricing
          className="pt-16 pb-16 sm:pt-20 sm:pb-20"
          title={plans.title}
          currency={plans.currency}
          yearlyNote={plans.yearlyNote}
          plans={plans.list.map((p, i) => ({
            ...p,
            action: (
              <Button
                size="lg"
                variant={i === 1 ? 'primary' : 'outline'}
                render={<a href="/sign-up" />}
                nativeButton={false}
              >
                {p.action}
              </Button>
            ),
          }))}
          rows={plans.rows}
        />

        <section className="bg-sunken">
          <div className="mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-16 sm:px-6">
            <h2 className="type-display text-3xl">{extras.title}</h2>
            <p className="mt-2 text-muted-foreground">{extras.intro}</p>
            <dl className="mt-10 border-t">
              {extras.list.map((e) => (
                <div
                  key={e.what}
                  className="grid gap-x-10 gap-y-1 border-b py-5 md:grid-cols-[14rem_minmax(0,1fr)_14rem]"
                >
                  <dt className="font-semibold">{e.what}</dt>
                  <dd className="max-w-[58ch]">{e.why}</dd>
                  <dd className="text-muted-foreground md:text-right">
                    <span className="md:sr-only">Goes to: </span>
                    {e.who}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Questions
          open
          title="Before you pay"
          items={content.questions}
          contact={
            <>
              Something else about money? Write to{' '}
              <Link href={`mailto:${content.contact}`}>{content.contact}</Link>. A person reads it.
            </>
          }
        />
      </main>
      <SiteFooter
        links={[
          { label: 'Terms', href: '/terms' },
          { label: 'Status', href: '/status' },
          { label: 'Contact', href: '/contact' },
        ]}
        note="Kiln Queue is invented for this page, and so are its prices."
      />
    </div>
  )
}
