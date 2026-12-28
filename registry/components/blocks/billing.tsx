'use client'

import { DownloadSimpleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Meter, type MeterProps } from '@/components/ui/meter'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/cn'

export interface Invoice {
  id: string
  date: string
  amount: string
  status: 'paid' | 'due' | 'failed'
  href: string
}

export interface BillingProps {
  /** Name and price, as people say them: "Workshop", "£24 a month". */
  plan: { name: string; price: string; includes?: ReactNode }
  /** The next charge in one sentence: when, how much, from what. */
  next?: ReactNode
  /** Used against the plan's limits. */
  usage: Pick<MeterProps, 'label' | 'value' | 'max' | 'format' | 'warnText' | 'dangerText'>[]
  invoices: Invoice[]
  onChangePlan: () => void
  onChangePayment: () => void
  /** The last payment did not go through. Say what stops working and when. */
  failed?: ReactNode
  className?: string
}

const STATUS = {
  paid: { variant: 'neutral', word: 'Paid' },
  due: { variant: 'info', word: 'Due' },
  failed: { variant: 'destructive', word: 'Failed' },
} as const

/** What it costs, when the next charge comes, how much is used and where the invoices are. */
export function Billing({
  plan,
  next,
  usage,
  invoices,
  onChangePlan,
  onChangePayment,
  failed,
  className,
}: BillingProps) {
  return (
    <div data-slot="billing" className={cn('@container grid w-full gap-9', className)}>
      {failed && (
        <Alert variant="destructive" role="alert">
          <AlertTitle>The last payment did not go through</AlertTitle>
          <AlertDescription>{failed}</AlertDescription>
          <AlertActions>
            <Button size="sm" onClick={onChangePayment}>
              Update payment method
            </Button>
          </AlertActions>
        </Alert>
      )}
      <section
        aria-label="Plan"
        className="grid items-end gap-x-10 gap-y-5 @2xl:grid-cols-[minmax(0,1fr)_auto]"
      >
        <div className="grid gap-1.5">
          <h2 className="type-display text-3xl">
            {plan.name}, {plan.price}
          </h2>
          {plan.includes && <p className="max-w-[56ch] text-muted-foreground text-sm">{plan.includes}</p>}
          {next && <p className="text-sm">{next}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={onChangePlan}>
            Change plan
          </Button>
          {!failed && (
            <Button variant="ghost" onClick={onChangePayment}>
              Payment method
            </Button>
          )}
        </div>
      </section>

      <section
        aria-label="Usage"
        className="grid items-start gap-x-10 gap-y-5 border-t pt-6 @2xl:grid-cols-2"
      >
        {usage.map((u) => (
          <Meter key={u.label} {...u} />
        ))}
      </section>

      <section aria-label="Invoices">
        <h2 className="pb-1 font-semibold text-base">Invoices</h2>
        {invoices.length === 0 ? (
          <p className="py-3 text-muted-foreground text-sm">
            The first one appears here after the first charge.
          </p>
        ) : (
          <Table aria-label="Invoices">
            <TableHeader>
              <TableRow>
                <TableHead className="pl-0">Date</TableHead>
                <TableHead className="hidden @xl:table-cell">Number</TableHead>
                <TableHead>Status</TableHead>
                <TableHead numeric>Amount</TableHead>
                <TableHead className="w-10 pr-0">
                  <span className="sr-only">Download</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((i) => (
                <TableRow key={i.id} className="[tbody>&]:hover:*:bg-transparent">
                  <TableCell className="whitespace-nowrap pl-0">{i.date}</TableCell>
                  <TableCell className="hidden font-mono text-muted-foreground text-xs @xl:table-cell">
                    {i.id}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS[i.status].variant}>{STATUS[i.status].word}</Badge>
                  </TableCell>
                  <TableCell numeric>{i.amount}</TableCell>
                  <TableCell className="pr-0">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      nativeButton={false}
                      render={<a href={i.href} aria-label={`Download the invoice of ${i.date}`} />}
                    >
                      <DownloadSimpleIcon />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  )
}
