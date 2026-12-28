import { Hatching, type HatchingProps } from '@/components/backgrounds/hatching'
import { cn } from '@/lib/cn'

const plots = [
  { id: 'A1', area: '412 m²', taken: true, span: 'col-span-2' },
  { id: 'A2', area: '380 m²', taken: false, span: '' },
  { id: 'A3', area: '395 m²', taken: true, span: '' },
  { id: 'B1', area: '520 m²', taken: false, span: '' },
  { id: 'B2', area: '505 m²', taken: true, span: '' },
  { id: 'B3', area: '610 m²', taken: false, span: 'col-span-2' },
]

/** Hatching for what cannot be chosen. It is still there without colour, also in print. */
export function Plots() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold">Plots by the canal</h3>
        <span className="text-muted-foreground text-sm">Hatched plots are sold</span>
      </div>
      <ul className="grid grid-cols-4 gap-px overflow-clip rounded-lg border bg-border">
        {plots.map((p) => (
          <li
            key={p.id}
            className={cn('relative isolate grid h-28 content-between bg-background p-3 text-sm', p.span)}
          >
            {p.taken && <Hatching density={1.1} />}
            <span className="-m-1 w-fit bg-background px-1 font-medium">{p.id}</span>
            <span className="-m-1 w-fit bg-background px-1 text-muted-foreground">
              {p.taken ? 'Sold' : p.area}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const layers: { material: HatchingProps['material']; name: string; size: string; height: string }[] = [
  { material: 'brick', name: 'Clinker', size: '115 mm', height: 'h-14' },
  { material: 'wool', name: 'Mineral wool', size: '160 mm', height: 'h-12' },
  { material: 'concrete', name: 'Concrete', size: '200 mm', height: 'h-24' },
  { material: 'steel', name: 'Steel beam', size: '12 mm', height: 'h-6' },
  { material: 'earth', name: 'Earth', size: '', height: 'h-20' },
]

/** Each hatch means a material, as in a section drawing. */
export function WallSection() {
  return (
    <ul className="grid w-full max-w-lg border-border-strong border-y">
      {layers.map((l) => (
        <li
          key={l.name}
          className="grid grid-cols-[1fr_10rem] items-center gap-4 border-border-strong border-b last:border-b-0"
        >
          <div className={cn('relative isolate border-border-strong border-x', l.height)}>
            <Hatching material={l.material} tone="ink" seed={4} />
          </div>
          <span className="flex justify-between text-sm">
            {l.name} <span className="text-muted-foreground tabular-nums">{l.size}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
