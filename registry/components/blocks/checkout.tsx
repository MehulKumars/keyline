'use client'

import { CaretDownIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useState } from 'react'
import { type BasketLine, basketTotal } from '@/components/blocks/basket'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { RadioCard, RadioGroup } from '@/components/ui/radio-group'
import { cn } from '@/lib/cn'
import { addUp, money } from '@/lib/money'

export interface DeliveryWay {
  value: string
  label: string
  /** When it arrives, as a day: "Wednesday 30 December". */
  when: string
  price: number
  /** Collecting needs no address. */
  noAddress?: boolean
}

export interface CheckoutValues {
  email: string
  phone: string
  name: string
  street: string
  city: string
  postcode: string
  delivery: string
}

export interface CheckoutProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: string
  lines: BasketLine[]
  deliveries: DeliveryWay[]
  /**
   * The payment provider's own fields go here (Stripe, Razorpay, Adyen and so on).
   * Never build card inputs yourself: card numbers must not touch your page.
   */
  payment: ReactNode
  /** Throw an Error whose message says what to do, and it is shown above the button. */
  onOrder: (values: CheckoutValues) => Promise<unknown>
  /** What an Indian PIN, a UK postcode or a US ZIP looks like. */
  postcode?: { label: string; pattern: string; example: string }
  /** Under the button: terms, or when the card is charged. */
  note?: ReactNode
  currency?: string
  locale?: string
}

/** Contact, delivery and payment on one page, with the order always in view. */
export function Checkout({
  title = 'Checkout',
  lines,
  deliveries,
  payment,
  onOrder,
  postcode = { label: 'PIN code', pattern: '[1-9][0-9]{5}', example: '560001' },
  note,
  currency,
  locale,
  className,
  ...props
}: CheckoutProps) {
  const [way, setWay] = useState(deliveries[0]?.value ?? '')
  // Kept here, because the fields leave the page while collecting is chosen.
  const [address, setAddress] = useState({ street: '', city: '', postcode: '' })
  const part = (name: keyof typeof address) => ({
    value: address[name],
    onValueChange: (value: string) => setAddress((now) => ({ ...now, [name]: value })),
  })
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string>()
  const show = (amount: number) => (amount === 0 ? 'Free' : money(amount, currency, locale))
  const delivery = deliveries.find((d) => d.value === way)
  const goods = basketTotal(lines, currency)
  const total = addUp([goods, delivery?.price ?? 0], currency)
  const count = lines.reduce((sum, l) => sum + l.quantity, 0)

  const summary = (
    <div className="grid gap-5">
      <ul className="grid gap-4">
        {lines.map((l) => (
          <li key={l.id} className="flex items-center gap-3 text-sm">
            {l.media && (
              <div className="image-edge relative size-12 shrink-0 overflow-hidden rounded-md [&>*]:absolute [&>*]:inset-0">
                {l.media}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {l.quantity > 1 && <span className="tabular-nums">{l.quantity} × </span>}
                {l.name}
              </p>
              {l.detail && <p className="text-muted-foreground">{l.detail}</p>}
            </div>
            <span className="shrink-0 tabular-nums">{show(l.price * l.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 border-t pt-4 text-sm tabular-nums">
        <dt className="text-muted-foreground">Goods</dt>
        <dd className="text-right">{show(goods)}</dd>
        <dt className="text-muted-foreground">{delivery?.label ?? 'Delivery'}</dt>
        <dd className="text-right">{show(delivery?.price ?? 0)}</dd>
        <dt className="pt-1 font-semibold text-lg">Total</dt>
        <dd className="pt-1 text-right font-semibold text-lg">{show(total)}</dd>
      </dl>
    </div>
  )

  return (
    <section data-slot="checkout" className={cn('mx-auto w-full max-w-5xl', className)} {...props}>
      <h1 className="type-display mb-6 text-4xl">{title}</h1>
      <Collapsible className="sticky top-0 z-10 mb-8 border-y bg-background md:hidden">
        <CollapsibleTrigger className="group flex min-h-12 w-full cursor-pointer items-center gap-2 text-sm">
          <CaretDownIcon
            aria-hidden
            className="size-4 transition-[rotate] duration-base group-data-panel-open:rotate-180"
          />
          Your order, {count} {count === 1 ? 'thing' : 'things'}
          <span className="ml-auto font-semibold text-base tabular-nums">{show(total)}</span>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="max-h-[60dvh] overflow-y-auto overscroll-contain pt-2 pb-5">{summary}</div>
        </CollapsibleContent>
      </Collapsible>

      <div className="grid items-start gap-x-16 md:grid-cols-[minmax(0,1fr)_20rem]">
        <Form
          className="gap-10"
          onFormSubmit={async (values) => {
            setBusy(true)
            setProblem(undefined)
            try {
              await onOrder({ ...(values as unknown as CheckoutValues), delivery: way })
            } catch (error) {
              setProblem(error instanceof Error ? error.message : 'Try again in a minute.')
            } finally {
              setBusy(false)
            }
          }}
        >
          <Part title="Contact">
            <Field name="email">
              <FieldLabel>Email</FieldLabel>
              <Input type="email" required autoComplete="email" />
              <FieldDescription>The receipt and the tracking link go here.</FieldDescription>
              <FieldError match="valueMissing">Enter an email so we can send the receipt.</FieldError>
              <FieldError match="typeMismatch">
                This needs an @ and an ending, such as name@example.com.
              </FieldError>
            </Field>
            <Field name="phone">
              <FieldLabel hint="optional">Phone</FieldLabel>
              <Input type="tel" autoComplete="tel" />
              <FieldDescription>Only for the courier, if nobody opens the door.</FieldDescription>
            </Field>
          </Part>

          <Part title="Delivery">
            <RadioGroup value={way} onValueChange={(v) => setWay(String(v))} aria-label="How it gets to you">
              {deliveries.map((d) => (
                <RadioCard
                  key={d.value}
                  value={d.value}
                  title={d.label}
                  description={d.when}
                  aside={show(d.price)}
                />
              ))}
            </RadioGroup>
            <Field name="name">
              <FieldLabel>Full name</FieldLabel>
              <Input required autoComplete="name" />
              <FieldError match="valueMissing">Enter the name to write on the parcel.</FieldError>
            </Field>
            {!delivery?.noAddress && (
              <>
                <Field name="street">
                  <FieldLabel>House and street</FieldLabel>
                  <Input required autoComplete="street-address" {...part('street')} />
                  <FieldError match="valueMissing">Enter the house number and the street.</FieldError>
                </Field>
                <div className="grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_9rem]">
                  <Field name="city">
                    <FieldLabel>City</FieldLabel>
                    <Input required autoComplete="address-level2" {...part('city')} />
                    <FieldError match="valueMissing">Enter the city.</FieldError>
                  </Field>
                  <Field name="postcode">
                    <FieldLabel>{postcode.label}</FieldLabel>
                    <Input
                      required
                      pattern={postcode.pattern}
                      autoComplete="postal-code"
                      {...part('postcode')}
                    />
                    <FieldError match="valueMissing">Enter the {postcode.label}.</FieldError>
                    <FieldError match="patternMismatch">It looks like {postcode.example}.</FieldError>
                  </Field>
                </div>
              </>
            )}
          </Part>

          <Part title="Payment">{payment}</Part>

          <div className="grid gap-3">
            {problem && (
              <Alert variant="destructive" role="alert">
                <AlertTitle>The order did not go through</AlertTitle>
                <AlertDescription>{problem}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" size="lg" loading={busy} className="w-full">
              {total === 0 ? 'Place the order' : `Pay ${show(total)}`}
            </Button>
            {note && <p className="text-muted-foreground text-sm">{note}</p>}
          </div>
        </Form>

        <aside aria-label="Your order" className="sticky top-8 hidden md:block">
          <h2 className="mb-5 font-semibold text-lg">Your order</h2>
          {summary}
        </aside>
      </div>
    </section>
  )
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="grid min-w-0 gap-4">
      <legend className="mb-4 font-semibold text-lg">{title}</legend>
      {children}
    </fieldset>
  )
}
