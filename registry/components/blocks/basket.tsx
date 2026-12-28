'use client'

import { TrashIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { NumberField } from '@/components/ui/number-field'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/cn'
import { addUp, money } from '@/lib/money'

export interface BasketLine {
  id: string
  name: string
  /** Which one: "Black, 140 mm". */
  detail?: string
  /** For one. */
  price: number
  quantity: number
  /** The most that can be bought at once, such as what is left. */
  max?: number
  /** Fills a small square. */
  media?: ReactNode
  href?: string
}

export interface BasketProps extends Omit<ComponentProps<'section'>, 'title'> {
  lines: BasketLine[]
  onLinesChange: (lines: BasketLine[]) => void
  /** Leave out inside a sheet that already has a title. */
  title?: string
  /** What delivery costs. Zero is written as "Free". */
  delivery?: number
  /** Taxes, returns or what happens next, under the total. */
  note?: ReactNode
  /** The way on, normally one large button. */
  action: ReactNode
  /** What to do when nothing is in it. */
  emptyAction?: ReactNode
  currency?: string
  locale?: string
}

export const basketTotal = (lines: BasketLine[], currency?: string) =>
  addUp(
    lines.map((l) => l.price * l.quantity),
    currency,
  )

/**
 * What is about to be bought. Goes to two columns when it has the room, so the same
 * block works on a page and in a sheet. Needs one Toaster near the root for Undo.
 */
export function Basket({
  lines,
  onLinesChange,
  title,
  delivery,
  note,
  action,
  emptyAction,
  currency,
  locale,
  className,
  ...props
}: BasketProps) {
  const latest = useRef({ lines, onLinesChange })
  const box = useRef<HTMLElement>(null)
  useEffect(() => {
    latest.current = { lines, onLinesChange }
  })
  const show = (amount: number) => money(amount, currency, locale)
  const goods = basketTotal(lines, currency)
  const Name = title ? 'h3' : 'p'

  const remove = (line: BasketLine, index: number) => {
    onLinesChange(lines.filter((l) => l.id !== line.id))
    // The pressed button is gone, so focus goes to the basket instead of the top of the page.
    box.current?.focus()
    toast(`Removed ${line.name}`, {
      action: {
        label: 'Undo',
        onClick: () => {
          const now = latest.current
          if (now.lines.some((l) => l.id === line.id)) return
          now.onLinesChange([...now.lines.slice(0, index), line, ...now.lines.slice(index)])
        },
      },
    })
  }

  return (
    <section
      ref={box}
      tabIndex={-1}
      data-slot="basket"
      aria-label={title ?? 'Basket'}
      className={cn('@container w-full outline-none', className)}
      {...props}
    >
      {title && <h2 className="type-display mb-6 text-4xl">{title}</h2>}
      {lines.length === 0 ? (
        <Empty className="border-y">
          <EmptyTitle as={Name === 'p' ? 'div' : 'h3'}>Your basket is empty</EmptyTitle>
          <EmptyDescription className="text-balance">
            What you add stays here until you order or take it out.
          </EmptyDescription>
          {emptyAction && <EmptyActions>{emptyAction}</EmptyActions>}
        </Empty>
      ) : (
        <div className="grid items-start gap-x-14 gap-y-6 @3xl:grid-cols-[minmax(0,1fr)_18rem]">
          <ul className="divide-y border-y">
            {lines.map((line, index) => (
              <li key={line.id} className="flex gap-4 py-4">
                {line.media && (
                  <div className="image-edge relative size-20 shrink-0 overflow-hidden rounded-md [&>*]:absolute [&>*]:inset-0">
                    {line.media}
                  </div>
                )}
                <div className="grid min-w-0 flex-1 gap-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <Name className="font-semibold">
                        {line.href ? (
                          <a href={line.href} className="rounded-sm underline-offset-4 hover:underline">
                            {line.name}
                          </a>
                        ) : (
                          line.name
                        )}
                      </Name>
                      {line.detail && <p className="text-muted-foreground text-sm">{line.detail}</p>}
                    </div>
                    <div className="shrink-0 text-right tabular-nums">
                      <p className="font-medium">{show(line.price * line.quantity)}</p>
                      {line.quantity > 1 && (
                        <p className="text-muted-foreground text-xs">{show(line.price)} each</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <NumberField
                      aria-label={`How many of ${line.name}`}
                      min={1}
                      max={line.max}
                      value={line.quantity}
                      // Null is an emptied box, on the way to another number.
                      onValueChange={(n) =>
                        n !== null &&
                        onLinesChange(lines.map((l) => (l.id === line.id ? { ...l, quantity: n } : l)))
                      }
                      className="w-28 [&>div]:h-control-sm [&_button]:w-control-sm"
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${line.name}`}
                      onClick={() => remove(line, index)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <TrashIcon />
                    </Button>
                    {line.max !== undefined && line.quantity >= line.max && (
                      <span className="text-muted-foreground text-xs">That is all we have</span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="grid gap-4 @3xl:sticky @3xl:top-24">
            <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 text-sm tabular-nums">
              {delivery !== undefined && (
                <>
                  <dt className="text-muted-foreground">Goods</dt>
                  <dd className="text-right">{show(goods)}</dd>
                  <dt className="text-muted-foreground">Delivery</dt>
                  <dd className="text-right">{delivery === 0 ? 'Free' : show(delivery)}</dd>
                </>
              )}
              <dt className="pt-1 font-semibold text-lg">Total</dt>
              <dd aria-live="polite" className="pt-1 text-right font-semibold text-lg">
                {show(addUp([goods, delivery ?? 0], currency))}
              </dd>
            </dl>
            <div className="grid *:w-full">{action}</div>
            {note && <p className="text-muted-foreground text-sm">{note}</p>}
          </div>
        </div>
      )}
    </section>
  )
}
