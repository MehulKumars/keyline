import { DatePicker } from '@/components/ui/date-picker'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'

export function Appointment() {
  return (
    <Field name="visit" className="max-w-56">
      <FieldLabel>Visit date</FieldLabel>
      <DatePicker defaultValue={new Date(2027, 0, 14)} isDateDisabled={(d) => d.getDay() === 0} />
      <FieldDescription>The clinic is shut on Sundays.</FieldDescription>
    </Field>
  )
}
