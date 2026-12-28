import { useId, useState } from 'react'
import { Dimensions } from '@/components/backgrounds/dimensions'

/** One pixel is four millimetres here. The numbers follow the shelf, not the other way round. */
export function ShelfPlanner() {
  const [width, setWidth] = useState(70)
  const id = useId()
  return (
    <div className="grid w-full max-w-xl gap-6">
      <div style={{ width: `${width}%` }}>
        <Dimensions format={(px) => `${(px * 4).toLocaleString('en')} mm`}>
          <div className="grid h-52 grid-rows-3 rounded-xs border-2 border-foreground bg-card">
            <div className="flex border-foreground border-b-2">
              <i className="flex-1 border-foreground border-r-2" />
              <i className="flex-2" />
            </div>
            <div className="flex border-foreground border-b-2">
              <i className="flex-2 border-foreground border-r-2" />
              <i className="flex-1" />
            </div>
            <div />
          </div>
        </Dimensions>
      </div>
      <label htmlFor={id} className="flex items-center gap-4 text-sm">
        Width
        <input
          id={id}
          type="range"
          min={45}
          max={100}
          value={width}
          onChange={(e) => setWidth(Number(e.target.value))}
          className="flex-1 accent-(--brand)"
        />
      </label>
    </div>
  )
}
