import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

/** A single field with its button, on one line. */
export function Invite() {
  const id = useId()
  return (
    <form className="grid max-w-sm gap-1.5" onSubmit={(e) => e.preventDefault()}>
      <Label htmlFor={id}>Invite a teammate</Label>
      <div className="flex gap-2">
        <Input id={id} type="email" autoComplete="off" inputMode="email" placeholder="name@studio.in" />
        <Button type="submit">Send invite</Button>
      </div>
    </form>
  )
}

export function States() {
  return (
    <div className="grid max-w-sm gap-3">
      <Input aria-label="Empty" placeholder="Search by order number" />
      <Input
        aria-label="Long value"
        defaultValue="Quarterly maintenance visit for the rooftop solar panels, block C"
      />
      <Input aria-label="Invalid" aria-invalid defaultValue="31/02/2027" />
      <Input aria-label="Disabled" disabled defaultValue="INV-2041" />
    </div>
  )
}
