'use client'

import { type ComponentProps, type ReactNode, useState } from 'react'
import { FilterBar, type FilterField, type FilterValue, filterRows } from '@/components/blocks/filter-bar'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'
import { cn } from '@/lib/cn'
import { money } from '@/lib/money'

export interface ListProduct {
  id: string
  name: string
  href: string
  price: number
  /** What it is for, in a few words. */
  line?: string
  /** Fills its frame. */
  media: ReactNode
  /** Gets a large picture while the list is in your own order. */
  featured?: boolean
  /** A fact that changes the decision, such as "Back on 12 January". */
  note?: ReactNode
  /** What the filters look at: one value per filter id. */
  is?: Record<string, string>
}

export interface ProductListProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: string
  products: ListProduct[]
  filters?: FilterField[]
  /** What one and several of them are called, for the count. */
  nouns?: [one: string, many: string]
  currency?: string
  locale?: string
}

const START: FilterValue = { query: '', filters: {}, sort: 'shop' }
const SORTS = [
  { value: 'shop', label: 'Our order' },
  { value: 'low', label: 'Price, low first' },
  { value: 'high', label: 'Price, high first' },
  { value: 'name', label: 'Name, A to Z' },
]

/** Everything for sale. The shop's favourites are larger until someone filters or sorts. */
export function ProductList({
  title,
  products,
  filters = [],
  nouns = ['thing', 'things'],
  currency,
  locale,
  className,
  ...props
}: ProductListProps) {
  const [value, setValue] = useState(START)
  const shown = filterRows(products, value, {
    text: (p) => `${p.name} ${p.line ?? ''}`,
    field: (p, id) => p.is?.[id] ?? '',
    sort: {
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      name: (a, b) => a.name.localeCompare(b.name),
    },
  })
  // Once people ask for their own order, a large picture would only be in the way.
  const ownOrder =
    value.sort === 'shop' && !value.query.trim() && !Object.values(value.filters).some((on) => on.length)
  const Name = title ? 'h3' : 'h2'

  return (
    <section
      data-slot="product-list"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)]', className)}
      {...props}
    >
      {title && <h2 className="type-display mb-6 text-4xl">{title}</h2>}
      <FilterBar
        fields={filters}
        sorts={SORTS}
        value={value}
        onValueChange={setValue}
        count={`${shown.length} ${shown.length === 1 ? nouns[0] : nouns[1]}`}
        searchLabel={`Search ${nouns[1]}`}
        className="mb-6"
      />
      {shown.length === 0 ? (
        <Empty className="border-y">
          <EmptyTitle as={Name}>Nothing here matches</EmptyTitle>
          <EmptyDescription>
            {value.query.trim()
              ? `There is no "${value.query.trim()}" with these filters. Try a shorter word.`
              : 'No product has all of these at once. Take one filter off.'}
          </EmptyDescription>
          <EmptyActions>
            <Button size="sm" variant="outline" onClick={() => setValue(START)}>
              Show all {nouns[1]}
            </Button>
          </EmptyActions>
        </Empty>
      ) : (
        <ul className="grid grid-flow-dense grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-5 md:gap-y-10">
          {shown.map((p) => {
            const large = ownOrder && p.featured
            return (
              <li
                key={p.id}
                className={cn('group relative flex min-w-0 flex-col', large && 'col-span-2 md:row-span-2')}
              >
                <div
                  className={cn(
                    'image-edge relative overflow-hidden rounded-lg [&>*]:absolute [&>*]:inset-0',
                    large ? 'aspect-[5/4] md:aspect-auto md:min-h-0 md:flex-1' : 'aspect-square',
                  )}
                >
                  {p.media}
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <Name
                    className={cn(
                      'wrap-anywhere min-w-0 font-semibold decoration-2 decoration-brand-line underline-offset-4 group-hover:underline',
                      large && 'text-xl',
                    )}
                  >
                    <a href={p.href} className="rounded-sm after:absolute after:inset-0">
                      {p.name}
                    </a>
                  </Name>
                  <span className={cn('shrink-0 tabular-nums', large && 'text-xl')}>
                    {money(p.price, currency, locale)}
                  </span>
                </div>
                {p.line && (
                  <p className={cn('text-muted-foreground text-sm', !large && 'max-sm:hidden')}>{p.line}</p>
                )}
                {p.note && <p className="font-medium text-sm">{p.note}</p>}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
