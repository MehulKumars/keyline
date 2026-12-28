import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/cn'
import { addUp, fromMinor, percentOf, toMinor } from '@/lib/money'

export interface InvoiceParty {
  name: string
  /** One string per line of the address. */
  address: string[]
  taxId?: string
}

export interface InvoiceLine {
  what: string
  /** A second, quieter line: a period, a reference. */
  detail?: string
  quantity: number
  /** Price of one, without tax. */
  price: number
  /** In percent: 21 for 21%. */
  tax: number
}

export interface InvoiceProps {
  number: string
  from: InvoiceParty
  to: InvoiceParty
  /** ISO dates, such as 2026-12-01. */
  issued: string
  due: string
  /** The day it was paid. Leave it out while it is open. */
  paid?: string
  lines: InvoiceLine[]
  /** ISO code, such as EUR. */
  currency?: string
  /** Decides how dates and amounts are written. */
  locale?: string
  /** What this country calls it: VAT, GST, Sales tax. */
  taxName?: string
  /** Account and reference to pay to. Shown while it is open. */
  payTo?: { label: string; value: string }[]
  /** Buttons such as Pay and Print. They stay off the paper. */
  actions?: ReactNode
  /** Late, by your own clock. Adds the word Overdue. */
  overdue?: boolean
  /** Legal text, a thank you, a note about reverse charge. */
  note?: ReactNode
  className?: string
}

/** Paper has no soft fill behind the word, and the colours of dark mode are too light for it. */
const onPaper = 'print:px-0 print:font-semibold print:text-foreground'

/** Sums per line first, then tax once per rate: the way tax offices expect it. All in whole cents. */
export function invoiceTotals(lines: Pick<InvoiceLine, 'quantity' | 'price' | 'tax'>[], currency = 'EUR') {
  const rates = new Map<number, number>()
  for (const l of lines) rates.set(l.tax, (rates.get(l.tax) ?? 0) + toMinor(l.quantity * l.price, currency))
  const taxes = [...rates]
    .sort(([a], [b]) => b - a)
    .map(([rate, base]) => ({ rate, base, amount: percentOf(base, rate) }))
  const net = taxes.reduce((sum, t) => sum + t.base, 0)
  const tax = taxes.reduce((sum, t) => sum + t.amount, 0)
  const back = (minor: number) => fromMinor(minor, currency)
  return {
    net: back(net),
    taxes: taxes.map((t) => ({ rate: t.rate, base: back(t.base), amount: back(t.amount) })),
    total: back(net + tax),
  }
}

function Party({ label, party, taxName }: { label: string; party: InvoiceParty; taxName: string }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <address className="mt-1 not-italic">
        <span className="block font-semibold">{party.name}</span>
        {party.address.map((l) => (
          <span key={l} className="block">
            {l}
          </span>
        ))}
        {party.taxId && (
          <span className="block">
            {taxName} {party.taxId}
          </span>
        )}
      </address>
    </div>
  )
}

/**
 * An invoice that is also the printed one: A4, dark on white in every theme, no buttons.
 * `window.print()` in one of the `actions` is all it needs.
 */
export function Invoice({
  number,
  from,
  to,
  issued,
  due,
  paid,
  lines,
  currency = 'EUR',
  locale = 'en-GB',
  taxName = 'VAT',
  payTo = [],
  actions,
  overdue,
  note,
  className,
}: InvoiceProps) {
  const { net, taxes, total } = invoiceTotals(lines, currency)
  const money = (n: number) => new Intl.NumberFormat(locale, { style: 'currency', currency }).format(n)
  // Noon, so no time zone can move an invoice to the day before.
  const day = (iso: string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(`${iso}T12:00:00`))

  return (
    <article
      data-slot="invoice"
      aria-label={`Invoice ${number}`}
      className={cn(
        'mx-auto w-full max-w-[52rem] bg-card p-5 text-card-foreground text-sm sm:rounded-xl sm:p-12 sm:shadow-sm',
        'print:max-w-none print:rounded-none print:bg-transparent print:p-0 print:text-foreground print:shadow-none print:[color-scheme:light]',
        'print:[--background:Canvas] print:[--border:color-mix(in_oklab,CanvasText_22%,Canvas)] print:[--foreground:CanvasText] print:[--muted-foreground:color-mix(in_oklab,CanvasText_72%,Canvas)]',
        className,
      )}
    >
      <style href="kl-invoice" precedence="default">
        {'@page{size:A4;margin:16mm 17mm}'}
      </style>
      <header className="flex flex-wrap items-start justify-between gap-x-10 gap-y-6">
        <div>
          <h2 className="type-display text-3xl">Invoice</h2>
          <p className="mt-1 tabular-nums">{number}</p>
        </div>
        {/* The one thing the reader opened it for: what is owed, and until when. */}
        <div className="sm:text-right print:text-right">
          <p className="type-display text-3xl tabular-nums">{money(total)}</p>
          <p className="mt-1 flex flex-wrap items-center gap-2 sm:justify-end print:justify-end">
            {paid ? (
              <>
                <Badge variant="success" className={onPaper}>
                  Paid
                </Badge>{' '}
                on {day(paid)}
              </>
            ) : (
              <>
                {overdue ? (
                  <Badge variant="destructive" className={onPaper}>
                    Overdue
                  </Badge>
                ) : (
                  <Badge variant="warning" className={onPaper}>
                    Not paid yet
                  </Badge>
                )}{' '}
                due {day(due)}
              </>
            )}
          </p>
        </div>
      </header>
      {actions && <div className="mt-6 flex flex-wrap gap-2 print:hidden">{actions}</div>}

      <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 sm:gap-x-10 print:grid-cols-3">
        <Party label="From" party={from} taxName={taxName} />
        <Party label="To" party={to} taxName={taxName} />
        <dl className="grid content-start gap-3 max-sm:col-span-2 max-sm:grid-cols-2 max-sm:gap-x-6 print:col-span-1 print:grid-cols-1">
          <div>
            <dt className="text-muted-foreground">Date</dt>
            <dd className="mt-1">{day(issued)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Pay before</dt>
            <dd className="mt-1">{day(due)}</dd>
          </div>
        </dl>
      </div>

      <Table className="mt-10" containerClassName="print:overflow-visible">
        <TableHeader>
          <TableRow>
            <TableHead className="static bg-transparent pl-0">What</TableHead>
            <TableHead numeric className="static bg-transparent max-sm:hidden print:table-cell">
              Quantity
            </TableHead>
            <TableHead numeric className="static bg-transparent max-sm:hidden print:table-cell">
              Price
            </TableHead>
            <TableHead numeric className="static bg-transparent max-sm:hidden print:table-cell">
              {taxName}
            </TableHead>
            <TableHead numeric className="static bg-transparent pr-0">
              Amount
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="[&>tr:last-child>*]:border-b">
          {lines.map((l) => (
            <TableRow
              key={`${l.what} ${l.detail ?? ''}`}
              className="break-inside-avoid [tbody>&]:hover:*:bg-transparent"
            >
              <TableCell className="py-3 pl-0 align-top">
                <span className="font-medium">{l.what}</span>
                {l.detail && <span className="block text-muted-foreground">{l.detail}</span>}
                <span className="block text-muted-foreground tabular-nums sm:hidden print:hidden">
                  {l.quantity} at {money(l.price)}, {l.tax}% {taxName}
                </span>
              </TableCell>
              <TableCell numeric className="py-3 align-top max-sm:hidden print:table-cell">
                {l.quantity}
              </TableCell>
              <TableCell numeric className="py-3 align-top max-sm:hidden print:table-cell">
                {money(l.price)}
              </TableCell>
              <TableCell numeric className="py-3 align-top max-sm:hidden print:table-cell">
                {l.tax}%
              </TableCell>
              <TableCell numeric className="py-3 pr-0 align-top">
                {money(addUp([l.quantity * l.price], currency))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <div className="mt-6 grid gap-x-10 gap-y-8 break-inside-avoid sm:grid-cols-2 print:grid-cols-2">
        <dl className="grid content-start gap-2 tabular-nums sm:order-last sm:col-start-2 print:order-last print:col-start-2">
          <div className="flex justify-between gap-6">
            <dt className="text-muted-foreground">Without {taxName}</dt>
            <dd>{money(net)}</dd>
          </div>
          {taxes.map((t) => (
            <div key={t.rate} className="flex justify-between gap-6">
              <dt className="text-muted-foreground">
                {taxName} {t.rate}% on {money(t.base)}
              </dt>
              <dd>{money(t.amount)}</dd>
            </div>
          ))}
          <div className="mt-1 flex justify-between gap-6 border-t pt-3 font-semibold text-base">
            <dt>{paid ? 'Paid' : 'To pay'}</dt>
            <dd>{money(total)}</dd>
          </div>
        </dl>
        {!paid && payTo.length > 0 && (
          <div>
            <h3 className="font-semibold">Pay by bank transfer</h3>
            <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-1">
              {payTo.map((p) => (
                <div key={p.label} className="contents">
                  <dt className="text-muted-foreground">{p.label}</dt>
                  <dd className="break-words tabular-nums">{p.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
      {note && <div className="mt-10 max-w-[65ch] text-muted-foreground">{note}</div>}
    </article>
  )
}
