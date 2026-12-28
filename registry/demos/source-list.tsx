import { SourceList } from '@/components/ui/source-list'

export function UnderAnAnswer() {
  return (
    <div className="grid w-full max-w-xl gap-5">
      <p className="text-base">
        The bar at the river mouth has 1.8 m of water at low tide, so a boat drawing 1.5 m can cross in calm
        weather. With swell from the south, wait for half tide.
      </p>
      <SourceList
        sources={[
          {
            title: 'Harbour notes, east coast',
            href: '#notes',
            from: 'Your files, page 14',
            quote:
              'Least depth over the bar 1.8 m, shoaling after winter storms. Do not attempt in southerly swell.',
          },
          {
            title: 'Tide table for January',
            href: '#tides',
            from: 'Tide planner',
            quote: 'Low water 13:42 at 0.6 m, high water 19:55 at 3.1 m.',
          },
          { title: 'Notice to boats: buoy moved 40 m north', href: '#notice', from: 'Harbour office' },
        ]}
      />
    </div>
  )
}
