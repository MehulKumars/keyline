import { Ring } from '@/components/ui/ring'

export function SeatsSold() {
  return <Ring label="Seats sold for Friday" value={312} total={480} name="sold" restName="left" />
}

export function AlmostThere() {
  return (
    <div className="flex flex-wrap gap-10">
      <Ring size={128} label="Wedding replies" value={119} total={120} name="answered" restName="to come" />
      <Ring size={128} label="Boxes packed" value={2} total={340} name="packed" restName="to pack" />
      <Ring
        size={128}
        label="Storage"
        value={54}
        total={50}
        name="used"
        restName="free"
        format={(v) => `${v} GB`}
      />
    </div>
  )
}
