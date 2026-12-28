import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

const history = [
  ['Order placed', 'Monday, 09:12'],
  ['Payment taken', 'Monday, 09:12'],
  ['Packed in Leeds', 'Monday, 16:40'],
  ['Handed to courier', 'Tuesday, 07:05'],
  ['At the local depot', 'Tuesday, 19:30'],
  ['Out for delivery', 'Wednesday, 08:15'],
]

export function OrderDetails() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>View order</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Order 5812</SheetTitle>
          <SheetDescription>Two linen shirts to Priya Raman, Bristol</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <ul className="divide-y text-sm">
            {history.map(([what, when]) => (
              <li key={what} className="flex justify-between gap-4 py-3">
                <span>{what}</span>
                <span className="text-muted-foreground tabular-nums">{when}</span>
              </li>
            ))}
          </ul>
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button variant="ghost" />}>Close</SheetClose>
          <Button>Email tracking link</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export function Sides() {
  return (
    <div className="flex flex-wrap gap-2">
      {(['left', 'top', 'bottom'] as const).map((side) => (
        <Sheet key={side}>
          <SheetTrigger render={<Button variant="outline" />}>Open from the {side}</SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Narrow the list of recipes.</SheetDescription>
            </SheetHeader>
            <SheetBody>
              <p className="text-sm">Vegetarian, under 30 minutes, serves four.</p>
            </SheetBody>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  )
}
