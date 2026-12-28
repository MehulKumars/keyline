import { useState } from 'react'
import { FeaturePair } from '@/components/blocks/feature-pair'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const ORDERS = [
  ['7:30', 'Harbour Café', '40 rolls, 6 rye loaves', true],
  ['8:00', 'Nadia', 'Birthday cake, lemon, for 12', true],
  ['8:15', 'St Anne’s school', '3 trays of buns, no nuts', false],
  ['9:00', 'Mr Okoro', '1 seeded loaf, sliced', false],
  ['9:30', 'Tom at the boatyard', '12 pasties', false],
] as const

function OrderBook() {
  const [done, setDone] = useState(new Set(['7:30']))
  return (
    <div className="panel overflow-hidden">
      <div className="flex items-baseline justify-between gap-4 px-5 pt-5 pb-2">
        <p className="font-semibold text-lg">Friday’s orders</p>
        <p className="text-muted-foreground text-sm">
          {done.size} of {ORDERS.length} packed
        </p>
      </div>
      <Table className="px-2 pb-2">
        <TableHeader>
          <TableRow>
            <TableHead className="bg-panel">Packed</TableHead>
            <TableHead className="bg-panel">Pick up</TableHead>
            <TableHead className="bg-panel">Who</TableHead>
            <TableHead className="bg-panel max-sm:hidden">What</TableHead>
            <TableHead className="bg-panel max-sm:hidden">Paid</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ORDERS.map(([time, who, what, paid]) => (
            <TableRow key={time}>
              <TableCell>
                <span className="flex">
                  {' '}
                  <Checkbox
                    aria-label={`${who}, packed`}
                    checked={done.has(time)}
                    onCheckedChange={(on) => {
                      const next = new Set(done)
                      if (on) next.add(time)
                      else next.delete(time)
                      setDone(next)
                    }}
                  />
                </span>
              </TableCell>
              <TableCell>{time}</TableCell>
              <TableCell className="font-medium">
                {who}
                <span className="block font-normal text-muted-foreground sm:hidden">{what}</span>
              </TableCell>
              <TableCell className="max-sm:hidden">{what}</TableCell>
              <TableCell className="text-muted-foreground max-sm:hidden">
                {paid ? 'Yes' : 'At pick up'}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function BakeryOrderBook() {
  return (
    <FeaturePair
      main={{
        title: 'One list for the counter and the bakehouse',
        body: 'An order taken at the till is on the screen by the oven a second later. Tick it off when it is in the bag.',
        picture: <OrderBook />,
      }}
      others={[
        {
          title: 'It adds up the dough',
          body: 'Every order is turned back into flour, butter and trays, so the night shift knows what to weigh out.',
          picture: (
            <dl className="grid gap-1.5">
              {[
                ['White dough', '22.4 kg'],
                ['Rye dough', '9.6 kg'],
                ['Butter', '3.1 kg'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 border-b pb-1.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-semibold text-lg">{v}</dd>
                </div>
              ))}
            </dl>
          ),
        },
        {
          title: 'It tells people when to come',
          body: 'A text goes out when you tick the box. Nobody waits at the door at half past seven for a cake that is ready at eight.',
          picture: (
            <p className="max-w-60 rounded-xl rounded-bl-xs bg-brand-soft px-4 py-3 text-brand-text">
              Your lemon cake is ready. We are open until 14:00. Oven List, Mill Street
            </p>
          ),
        },
      ]}
    />
  )
}
