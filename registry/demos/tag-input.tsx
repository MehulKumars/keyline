import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { TagInput } from '@/components/ui/tag-input'

/** Try adding "Wood pigeon" twice, or paste a line with commas. */
export function Birds() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel>Birds seen</FieldLabel>
      <TagInput defaultValue={['Wood pigeon', 'Grey heron', 'Long-tailed tit']} max={8} name="birds" />
      <FieldDescription>Enter or a comma adds one. You can paste a whole list.</FieldDescription>
    </Field>
  )
}

/** The reason for refusing comes from you. */
export function Addresses() {
  return (
    <Field className="w-full max-w-md">
      <FieldLabel>Send the rota to</FieldLabel>
      <TagInput
        placeholder="name@bakery.example"
        check={(tag) =>
          /^\S+@\S+\.\S+$/.test(tag) ? undefined : 'An address looks like name@bakery.example.'
        }
      />
    </Field>
  )
}
