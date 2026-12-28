import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

/** One thing that stands on its own, with the one setting it is about. */
export function Plan() {
  return (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Studio plan</CardTitle>
        <CardDescription>Renews on 3 March for 12 seats.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">
            Change plan
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="font-semibold text-3xl">
          ₹14,400<span className="font-normal text-muted-foreground text-sm"> per month</span>
        </p>
      </CardContent>
      <CardFooter>
        <Button size="sm">Add seats</Button>
        <Button size="sm" variant="ghost">
          View invoices
        </Button>
      </CardFooter>
    </Card>
  )
}

export function LongTitle() {
  return (
    <Card className="max-w-72">
      <CardHeader>
        <CardTitle>Monsoon-season inventory reconciliation for the Pune warehouse</CardTitle>
        <CardDescription>Last edited 4 hours ago by Priya.</CardDescription>
      </CardHeader>
    </Card>
  )
}
