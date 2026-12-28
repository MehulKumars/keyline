import { useId } from 'react'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Label } from '@/components/ui/label'
import { OTPField } from '@/components/ui/otp-field'

export function SignInCode() {
  return (
    <Field name="code" className="max-w-xs">
      <FieldLabel>Sign-in code</FieldLabel>
      <OTPField groupSize={3} autoComplete="one-time-code" />
      <FieldDescription>Six digits, sent to your phone.</FieldDescription>
    </Field>
  )
}

export function Partly() {
  const id = useId()
  return (
    <div className="grid max-w-xs justify-items-start gap-1.5">
      <Label htmlFor={id}>Locker code</Label>
      <OTPField id={id} length={4} defaultValue="72" />
    </div>
  )
}
