import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

/** Wrapping a control makes the words clickable too. */
export function WithCheckbox() {
  return (
    <Label className="font-normal">
      <Checkbox defaultChecked /> Email me when a booking is cancelled
    </Label>
  )
}
