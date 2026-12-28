import { useState } from 'react'
import { SettingsForm, SettingsRow, SettingsSection, useDraft } from '@/components/blocks/settings-section'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NumberField } from '@/components/ui/number-field'
import { Switch } from '@/components/ui/switch'

/** Change something and the bar with Save comes up. Change it back and it goes. */
export function WorkshopSettings() {
  const [saved, setSaved] = useState({
    name: 'Harbour Cycles',
    phone: '+44 7700 900 100',
    stand: 6 as number | null,
    textReady: true,
    textLate: true,
    askReview: false,
  })
  const { draft, changed, set, reset } = useDraft(saved)
  return (
    <SettingsForm
      className="max-w-4xl"
      changes={changed.length}
      onDiscard={reset}
      onSave={async () => {
        await new Promise((r) => setTimeout(r, 700))
        setSaved(draft)
        reset()
        return undefined
      }}
    >
      <SettingsSection title="Workshop" description="Printed on tickets and at the top of every text.">
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input value={draft.name} onValueChange={(v) => set('name', v)} />
        </Field>
        <Field>
          <FieldLabel>Phone</FieldLabel>
          <Input type="tel" value={draft.phone} onValueChange={(v) => set('phone', v)} />
        </Field>
        <Field className="max-w-44">
          <FieldLabel>Places on the stand</FieldLabel>
          <NumberField min={1} max={40} value={draft.stand} onValueChange={(v) => set('stand', v)} />
          <FieldDescription>The diary stops taking bikes at this number.</FieldDescription>
        </Field>
      </SettingsSection>
      <SettingsSection title="Texts to customers" description="Sent between 9:00 and 19:00 only.">
        <SettingsRow
          htmlFor="text-ready"
          label="When a bike is ready"
          description="With the price and your opening hours."
        >
          <Switch id="text-ready" checked={draft.textReady} onCheckedChange={(v) => set('textReady', v)} />
        </SettingsRow>
        <SettingsRow
          htmlFor="text-late"
          label="When a job runs late"
          description="As soon as you move the date."
        >
          <Switch id="text-late" checked={draft.textLate} onCheckedChange={(v) => set('textLate', v)} />
        </SettingsRow>
        <SettingsRow
          htmlFor="ask-review"
          label="A week later"
          description="Asks whether everything still works."
        >
          <Switch id="ask-review" checked={draft.askReview} onCheckedChange={(v) => set('askReview', v)} />
        </SettingsRow>
      </SettingsSection>
    </SettingsForm>
  )
}
