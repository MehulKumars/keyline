'use client'

import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Tabs } from '@base-ui/react/tabs'
import { CheckCircleIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { NumberField } from '@/components/ui/number-field'
import { cn } from '@/lib/cn'
import { addUp, money } from '@/lib/money'

export interface ProductPicture {
  id: string
  /** What the picture shows. Names the thumbnail. */
  label: string
  /** Fills its frame. */
  media: ReactNode
}

export interface ProductOption {
  id: string
  label: string
  values: {
    value: string
    label: string
    /** Added to the price. */
    extra?: number
    /** Can still be looked at. Say when it is back: "Back on 12 January". */
    soldOut?: string
    /** The picture to show when this is chosen. */
    picture?: string
  }[]
}

export type ProductChoice = Record<string, string>

export interface ProductDetailProps extends Omit<ComponentProps<'section'>, 'title'> {
  name: string
  /** What it is and what it is good at, in one or two sentences. */
  line: ReactNode
  price: number
  /** Beside the price, such as "with four screws". */
  priceNote?: ReactNode
  pictures: ProductPicture[]
  options?: ProductOption[]
  /** When it arrives and what that costs, as a fact. */
  delivery: ReactNode
  /** Return a promise to show a spinner until it is done. */
  onAdd: (choice: ProductChoice, quantity: number) => unknown
  /** Shown beside the confirmation: a link or button to the basket. */
  basketAction?: ReactNode
  /** Sizes, material, care: anything read after the first look. */
  children?: ReactNode
  headingLevel?: 'h1' | 'h2'
  currency?: string
  locale?: string
}

/** One thing for sale: what it looks like, which one, what it costs, when it comes. */
export function ProductDetail({
  name,
  line,
  price,
  priceNote,
  pictures,
  options = [],
  delivery,
  onAdd,
  basketAction,
  children,
  headingLevel: Heading = 'h1',
  currency,
  locale,
  className,
  ...props
}: ProductDetailProps) {
  const id = useId()
  const [picture, setPicture] = useState(pictures[0]?.id)
  const [choice, setChoice] = useState<ProductChoice>(() =>
    Object.fromEntries(
      options.map((o) => [o.id, (o.values.find((v) => !v.soldOut) ?? o.values[0])?.value ?? '']),
    ),
  )
  const [quantity, setQuantity] = useState(1)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ text: string; failed?: boolean }>()

  const chosen = options.map((o) => o.values.find((v) => v.value === choice[o.id]))
  const missing = chosen.find((v) => v?.soldOut)
  const each = addUp([price, ...chosen.map((v) => v?.extra ?? 0)], currency)

  const pick = (option: ProductOption, value: string) => {
    setChoice({ ...choice, [option.id]: value })
    setMessage(undefined)
    const next = option.values.find((v) => v.value === value)?.picture
    if (next) setPicture(next)
  }

  const add = async () => {
    setBusy(true)
    setMessage(undefined)
    try {
      await onAdd(choice, quantity)
      setMessage({ text: quantity === 1 ? 'Added to your basket.' : `Added ${quantity} to your basket.` })
    } catch {
      setMessage({
        text: 'That did not reach your basket. Check your connection and try again.',
        failed: true,
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      data-slot="product-detail"
      aria-labelledby={`${id}-name`}
      className={cn(
        'mx-auto grid w-full max-w-[var(--page-width,72rem)] items-start gap-x-14 gap-y-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]',
        className,
      )}
      {...props}
    >
      <Tabs.Root
        value={picture}
        onValueChange={(next) => setPicture(String(next))}
        orientation="horizontal"
        className="grid min-w-0 gap-3"
      >
        {pictures.map((p) => (
          <Tabs.Panel
            key={p.id}
            value={p.id}
            className="image-edge relative aspect-square overflow-hidden rounded-xl [&>*]:absolute [&>*]:inset-0"
          >
            {p.media}
          </Tabs.Panel>
        ))}
        {pictures.length > 1 && (
          <Tabs.List
            activateOnFocus
            aria-label={`Pictures of ${name}`}
            className="-mt-1 -ml-1 flex flex-wrap gap-2 p-1"
          >
            {pictures.map((p) => (
              <Tabs.Tab
                key={p.id}
                value={p.id}
                aria-label={p.label}
                className="relative size-16 cursor-pointer overflow-hidden rounded-md outline-offset-2 ring-foreground ring-offset-2 ring-offset-background data-active:ring-2 sm:size-20"
              >
                <span aria-hidden className="pointer-events-none absolute inset-0">
                  {p.media}
                </span>
              </Tabs.Tab>
            ))}
          </Tabs.List>
        )}
      </Tabs.Root>

      <div className="grid min-w-0 gap-6 md:pt-2">
        <div className="grid gap-3">
          <Heading id={`${id}-name`} className="type-display text-balance text-4xl">
            {name}
          </Heading>
          <p className="max-w-[48ch] text-muted-foreground">{line}</p>
        </div>
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-semibold text-2xl tabular-nums">{money(each, currency, locale)}</span>
          {priceNote && <span className="text-muted-foreground text-sm">{priceNote}</span>}
        </p>

        {options.map((option, i) => {
          const now = chosen[i]
          return (
            <div key={option.id} className="grid gap-2">
              <p className="text-sm">
                <span id={`${id}-${option.id}`} className="font-medium">
                  {option.label}
                </span>
                {now?.soldOut && <span className="text-muted-foreground"> {now.label} is sold out</span>}
              </p>
              <RadioGroup
                value={choice[option.id]}
                onValueChange={(value) => pick(option, String(value))}
                aria-labelledby={`${id}-${option.id}`}
                className="flex flex-wrap gap-2"
              >
                {option.values.map((v) => (
                  <Radio.Root
                    key={v.value}
                    value={v.value}
                    className={cn(
                      'pressable hit-area inline-flex h-control-md min-w-control-lg cursor-pointer select-none items-center justify-center rounded-md border border-border-strong bg-background px-3.5 text-sm hover:bg-muted',
                      'data-checked:border-foreground data-checked:font-medium data-checked:ring-1 data-checked:ring-foreground',
                      v.soldOut &&
                        'border-dashed text-muted-foreground line-through data-checked:text-foreground',
                    )}
                  >
                    {v.label}
                    {v.soldOut && <span className="sr-only">, sold out</span>}
                  </Radio.Root>
                ))}
              </RadioGroup>
            </div>
          )
        })}

        <div className="grid gap-3">
          <div className="flex gap-2">
            <NumberField
              aria-label="How many"
              min={1}
              max={99}
              value={quantity}
              // Null is an emptied box, on the way to another number.
              onValueChange={(n) => n !== null && setQuantity(n)}
              disabled={!!missing}
              className="w-32 [&>div]:h-control-lg"
            />
            <Button size="lg" className="flex-1" loading={busy} disabled={!!missing} onClick={add}>
              {missing ? 'Sold out' : 'Add to basket'}
            </Button>
          </div>
          <div role="status" className="min-h-6 text-sm">
            {message ? (
              <span
                className={cn(
                  'flex flex-wrap items-center gap-x-2 font-medium',
                  message.failed ? 'text-destructive-text' : 'text-success-text',
                )}
              >
                {!message.failed && <CheckCircleIcon weight="fill" aria-hidden className="size-4" />}
                {message.text}
                {!message.failed && basketAction}
              </span>
            ) : (
              <span className="text-muted-foreground">{missing ? `${missing.soldOut}.` : delivery}</span>
            )}
          </div>
        </div>
        {children && <div className="border-t pt-5">{children}</div>}
      </div>
    </section>
  )
}
