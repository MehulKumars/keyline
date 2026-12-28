import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const lines = [
  ['Teak floor boards, 120 mm', '84', '₹1,240.00', '₹1,04,160.00'],
  ['Skirting, painted, 2.4 m', '32', '₹410.00', '₹13,120.00'],
  ['Fitting and finishing', '1', '₹18,500.00', '₹18,500.00'],
]

export function Quote() {
  return (
    <Table className="min-w-lg">
      <TableCaption>Prices include tax. The quote holds for 30 days.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Item</TableHead>
          <TableHead numeric>Qty</TableHead>
          <TableHead numeric>Rate</TableHead>
          <TableHead numeric>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {lines.map(([item, qty, rate, amount]) => (
          <TableRow key={item}>
            <TableHead scope="row" className="h-12 font-normal text-foreground">
              {item}
            </TableHead>
            <TableCell numeric>{qty}</TableCell>
            <TableCell numeric>{rate}</TableCell>
            <TableCell numeric>{amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell numeric>₹1,35,780.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}
