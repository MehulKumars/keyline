import { BicycleIcon, CarIcon, TrainIcon } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select'

const roles = [
  { value: 'view', label: 'Can view' },
  { value: 'edit', label: 'Can edit' },
  { value: 'admin', label: 'Admin' },
]

/** Input, select and button on one line. All three share a height. */
export function InARow() {
  return (
    <div className="flex max-w-lg flex-wrap gap-2 sm:flex-nowrap">
      <Input type="email" aria-label="Email" placeholder="name@studio.in" autoComplete="off" />
      <Select items={roles} defaultValue="view">
        <SelectTrigger aria-label="Role" className="w-36 shrink-0" />
        <SelectContent>
          {roles.map((r) => (
            <SelectItem key={r.value} value={r.value}>
              {r.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button>Invite</Button>
    </div>
  )
}

const travel = [
  {
    value: 'train',
    label: (
      <>
        <TrainIcon /> Train
      </>
    ),
  },
  {
    value: 'car',
    label: (
      <>
        <CarIcon /> Own car
      </>
    ),
  },
  {
    value: 'bike',
    label: (
      <>
        <BicycleIcon /> Bicycle
      </>
    ),
  },
]

export function IconsAndGroups() {
  return (
    <div className="grid max-w-56 gap-3">
      <Select items={travel}>
        <SelectTrigger aria-label="How you travel" placeholder="How you travel" />
        <SelectContent>
          <SelectGroup>
            <SelectGroupLabel>Claimable</SelectGroupLabel>
            {travel.slice(0, 2).map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectGroupLabel>Not claimable</SelectGroupLabel>
            <SelectItem value="bike">{travel[2]?.label}</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select disabled>
        <SelectTrigger aria-label="Cost centre" placeholder="Set by your manager" />
      </Select>
    </div>
  )
}
