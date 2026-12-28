import { Label } from '@/components/ui/label'
import { RadioCard, RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

export function Delivery() {
  return (
    <RadioGroup aria-label="Delivery" defaultValue="standard" className="max-w-sm">
      <RadioCard
        value="standard"
        title="Standard"
        aside="Free"
        description="Arrives in 4 to 6 working days."
      />
      <RadioCard value="express" title="Express" aside="₹180" description="Arrives the next working day." />
      <RadioCard
        value="pickup"
        title="Collect from the studio"
        description="Closed for stocktaking this week."
        disabled
      />
    </RadioGroup>
  )
}

export function Plain() {
  return (
    <RadioGroup aria-label="Repeat" defaultValue="week">
      {[
        ['never', 'Does not repeat'],
        ['week', 'Every week'],
        ['month', 'Every month'],
      ].map(([value, text]) => (
        <Label key={value} className="font-normal">
          <RadioGroupItem value={value} /> {text}
        </Label>
      ))}
    </RadioGroup>
  )
}
