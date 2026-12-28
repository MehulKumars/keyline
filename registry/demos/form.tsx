import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { DatePicker } from '@/components/ui/date-picker'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Form, FormStatus } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

const sizes = [2, 4, 6, 8].map((n) => ({ value: String(n), label: `${n} people` }))

/** Send it empty: each problem is named under its field and focus goes to the first one. */
export function TableBooking() {
  const [sending, setSending] = useState(false)
  const [saved, setSaved] = useState('')
  return (
    <Form
      className="max-w-sm"
      onFormSubmit={(values) => {
        setSending(true)
        setSaved('')
        setTimeout(() => {
          setSending(false)
          setSaved(`Table requested for ${values.name}. We will text you within an hour.`)
        }, 900)
      }}
    >
      <Field name="name">
        <FieldLabel>Name</FieldLabel>
        <Input required autoComplete="name" />
        <FieldError match="valueMissing">Enter the name to book under.</FieldError>
      </Field>
      <Field name="phone">
        <FieldLabel>Mobile number</FieldLabel>
        <Input required type="tel" inputMode="tel" autoComplete="tel" pattern="[0-9+ ]{10,}" />
        <FieldError match="valueMissing">Enter a number we can text.</FieldError>
        <FieldError match="patternMismatch">Use at least 10 digits.</FieldError>
      </Field>
      <div className="grid grid-cols-2 items-start gap-3">
        <Field name="date">
          <FieldLabel>Date</FieldLabel>
          <DatePicker required />
          <FieldError match="valueMissing">Pick a day.</FieldError>
        </Field>
        <Field name="guests">
          <FieldLabel>Guests</FieldLabel>
          <Select items={sizes} required>
            <SelectTrigger placeholder="How many" />
            <SelectContent>
              {sizes.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError match="valueMissing">Choose a table size.</FieldError>
        </Field>
      </div>
      <Field name="note">
        <FieldLabel hint="optional">Anything we should know</FieldLabel>
        <Textarea placeholder="A high chair, a birthday, an allergy" />
      </Field>
      <Field name="hold">
        <Label className="font-normal">
          <Checkbox required /> I will call if we are more than 15 minutes late
        </Label>
        <FieldError match="valueMissing">Tick this so we can hold the table.</FieldError>
      </Field>
      <Button type="submit" loading={sending} className="self-start">
        Request table
      </Button>
      <FormStatus>{saved}</FormStatus>
    </Form>
  )
}
