import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

/** Starts at three lines and grows as you type. */
export function Review() {
  return (
    <Field className="max-w-sm" name="review">
      <FieldLabel>Your review</FieldLabel>
      <Textarea placeholder="What did you order, and how was it?" />
      <FieldDescription>Other diners see this with your first name.</FieldDescription>
    </Field>
  )
}

export function LongText() {
  return (
    <Field className="max-w-sm" name="handover">
      <FieldLabel>Handover note</FieldLabel>
      <Textarea
        defaultValue={
          'Bed 4 had the dressing changed at 14:00.\nBed 7 is waiting for the blood report.\nThe family of bed 9 asked to speak to the doctor before discharge.\nPharmacy will send the evening doses at 18:30.'
        }
      />
    </Field>
  )
}
