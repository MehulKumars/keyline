import { Sparkline } from '@/components/ui/sparkline'

export function InRows() {
  return (
    <div className="grid w-fit gap-3 text-sm">
      {[
        ['Visits', [32, 41, 38, 52, 49, 63, 71, 68, 84]],
        ['Errors', [18, 14, 15, 9, 12, 7, 6, 4, 3]],
        ['Exports', []],
      ].map(([name, data]) => (
        <div key={name as string} className="flex items-center justify-between gap-6">
          <span className="w-20">{name as string}</span>
          <Sparkline label={name as string} data={data as number[]} />
        </div>
      ))}
    </div>
  )
}
