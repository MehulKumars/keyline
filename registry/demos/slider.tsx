import { useState } from 'react'
import { Slider } from '@/components/ui/slider'

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`

export function PriceRange() {
  const [value, setValue] = useState<readonly number[]>([1200, 4800])
  return (
    <div className="grid w-full max-w-xs gap-1">
      <p className="flex justify-between text-sm">
        <span className="font-medium">Price per night</span>
        <span className="text-muted-foreground tabular-nums">
          {rupees(value[0] ?? 0)} to {rupees(value[1] ?? 0)}
        </span>
      </p>
      <Slider
        value={value}
        onValueChange={(v) => setValue(v as readonly number[])}
        min={500}
        max={8000}
        step={100}
        thumbLabels={['Lowest price', 'Highest price']}
        formatValue={rupees}
      />
    </div>
  )
}

export function Single() {
  return (
    <div className="grid max-w-xs gap-3">
      <Slider defaultValue={65} thumbLabels={['Volume']} formatValue={(n) => `${n}%`} />
      <Slider defaultValue={30} disabled thumbLabels={['Brightness']} />
    </div>
  )
}
