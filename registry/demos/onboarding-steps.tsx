import { useState } from 'react'
import { OnboardingSteps } from '@/components/blocks/onboarding-steps'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NumberField } from '@/components/ui/number-field'
import { Textarea } from '@/components/ui/textarea'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** Setting up a bakery's order book. The order slip on the right fills in with the answers. */
export function BakeryOrders() {
  const [name, setName] = useState('')
  const [days, setDays] = useState(['Friday', 'Saturday'])
  const [notice, setNotice] = useState<number | null>(2)
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)
  const open = DAYS.filter((d) => days.includes(d))

  if (done) return <p role="status">The order book for {name} is open.</p>
  return (
    <OnboardingSteps
      onFinish={async () => {
        await new Promise((r) => setTimeout(r, 800))
        setDone(true)
      }}
      finishLabel="Open the order book"
      preview={
        <div className="panel grid gap-4 p-5 text-sm">
          <p className="text-muted-foreground text-xs">What customers will see</p>
          <p className="wrap-break-word type-display text-3xl">{name || 'Your bakery'}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            <dt className="text-muted-foreground">Pick up</dt>
            <dd>{open.length ? open.join(', ') : 'No days yet'}</dd>
            <dt className="text-muted-foreground">Order</dt>
            <dd>
              {notice ? `At least ${notice} ${notice === 1 ? 'day' : 'days'} before` : 'Up to the same day'}
            </dd>
          </dl>
          {note && <p className="wrap-break-word border-t pt-4">{note}</p>}
        </div>
      }
      steps={[
        {
          id: 'bakery',
          title: 'What is the bakery called?',
          description: 'This is the name on the order page and on every receipt.',
          content: (
            <Field name="name">
              <FieldLabel>Name</FieldLabel>
              <Input
                required
                value={name}
                onValueChange={setName}
                placeholder="Crust and Crumb"
                autoComplete="organization"
              />
              <FieldError match="valueMissing">Customers need a name to recognise you by.</FieldError>
            </Field>
          ),
        },
        {
          id: 'days',
          title: 'When can people pick up?',
          description: 'Orders can only be placed for these days. You can close single dates later.',
          content: (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                {DAYS.map((day) => (
                  <Label key={day} className="font-normal">
                    <Checkbox
                      name={day}
                      checked={days.includes(day)}
                      onCheckedChange={(on) => setDays(on ? [...days, day] : days.filter((d) => d !== day))}
                    />
                    {day}
                  </Label>
                ))}
              </div>
              <Field name="notice" className="max-w-40">
                <FieldLabel>Days of notice</FieldLabel>
                <NumberField min={0} max={14} value={notice} onValueChange={setNotice} />
                <FieldDescription>Sourdough usually needs 2.</FieldDescription>
              </Field>
            </>
          ),
        },
        {
          id: 'note',
          title: 'Anything customers should know?',
          description: 'It shows above the order form. Allergies and parking are the common ones.',
          optional: true,
          content: (
            <Field name="note">
              <FieldLabel>Note</FieldLabel>
              <Textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Everything is baked in a kitchen that uses nuts and sesame."
              />
            </Field>
          ),
        },
      ]}
    />
  )
}
