import { Alert, AlertActions, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

export function Variants() {
  return (
    <div className="grid max-w-lg gap-3">
      <Alert variant="warning">
        <AlertTitle>Your card expires on Friday</AlertTitle>
        <AlertDescription>Add a new one so the 1 April invoice goes through.</AlertDescription>
        <AlertActions>
          <Button size="sm">Update card</Button>
          <Button size="sm" variant="ghost">
            Remind me tomorrow
          </Button>
        </AlertActions>
      </Alert>
      <Alert variant="destructive">
        <AlertTitle>The import stopped at row 4,212</AlertTitle>
        <AlertDescription>The date column has text in it. Fix the row and upload again.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <AlertDescription>Domain verified. Mail will be sent from hello@harbour.example.</AlertDescription>
      </Alert>
      <Alert>
        <AlertDescription>Times are shown in India Standard Time.</AlertDescription>
      </Alert>
    </div>
  )
}
