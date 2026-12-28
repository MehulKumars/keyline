import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'

/** A shipping address: related fields under one legend. */
export function Address() {
  return (
    <FieldSet className="max-w-sm">
      <FieldLegend>Shipping address</FieldLegend>
      <FieldGroup>
        <Field name="street">
          <FieldLabel>Street</FieldLabel>
          <Input autoComplete="street-address" defaultValue="14 Harbour Lane" />
        </Field>
        <div className="grid grid-cols-[1fr_8rem] gap-3">
          <Field name="city">
            <FieldLabel>City</FieldLabel>
            <Input autoComplete="address-level2" defaultValue="Kochi" />
          </Field>
          <Field name="postcode">
            <FieldLabel>PIN code</FieldLabel>
            <Input autoComplete="postal-code" inputMode="numeric" placeholder="682001" />
          </Field>
        </div>
        <Field name="note">
          <FieldLabel hint="optional">Note for the courier</FieldLabel>
          <Input />
          <FieldDescription>Gate code, floor, or where to leave the parcel.</FieldDescription>
        </Field>
      </FieldGroup>
    </FieldSet>
  )
}

/** Help, error and disabled. The error takes the place of the help text. */
export function States() {
  return (
    <FieldGroup className="max-w-sm">
      <Field name="slug">
        <FieldLabel>Shop address</FieldLabel>
        <Input defaultValue="meera-ceramics" />
        <FieldDescription>Letters, numbers and dashes.</FieldDescription>
      </Field>
      <Field name="email" invalid>
        <FieldLabel hint="required">Email for receipts</FieldLabel>
        <Input type="email" autoComplete="email" defaultValue="meera@" />
        <FieldDescription>We send one receipt per order.</FieldDescription>
        <FieldError match>Add the part after the @, such as gmail.com.</FieldError>
      </Field>
      <Field name="plan" disabled>
        <FieldLabel>Plan</FieldLabel>
        <Input defaultValue="Studio, billed yearly" />
        <FieldDescription>Ask the account owner to change this.</FieldDescription>
      </Field>
    </FieldGroup>
  )
}
