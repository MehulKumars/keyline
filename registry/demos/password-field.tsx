import { Field, FieldLabel } from '@/components/ui/field'
import { PasswordField } from '@/components/ui/password-field'

export function NewPassword() {
  return (
    <Field name="password" className="max-w-xs">
      <FieldLabel>New password</FieldLabel>
      <PasswordField strength autoComplete="new-password" defaultValue="monsoon-42" />
    </Field>
  )
}

export function SignIn() {
  return (
    <Field name="current" className="max-w-xs">
      <FieldLabel>Password</FieldLabel>
      <PasswordField />
    </Field>
  )
}
