import { ResizablePanels } from '@/components/ui/resizable-panels'

const files = ['schema.sql', 'moorings.sql', 'late-arrivals.sql', 'by-harbour.sql', 'refunds-2026.sql']
const rows = [
  ['Falmouth', '212', '9'],
  ['Kinsale', '148', '3'],
  ['Brest', '131', '14'],
  ['Vigo', '96', '2'],
]

const query = `select harbour,
       count(*) as nights,
       count(*) filter (where arrived_at > due_at) as late
  from bookings
 where month = '2026-11'
 group by harbour
 order by nights desc;`

export function QueryTool() {
  return (
    <div className="panel h-96 w-full max-w-3xl overflow-hidden">
      <ResizablePanels
        label="Width of the file list"
        storageKey="demo-files"
        defaultSize={28}
        min={18}
        max={50}
        collapsible
      >
        <ul className="grid gap-0.5 p-2 text-sm">
          {files.map((file) => (
            <li
              key={file}
              aria-current={file === 'late-arrivals.sql' || undefined}
              className="truncate rounded-sm px-2 py-1.5 text-muted-foreground aria-current:bg-brand-soft aria-current:font-medium aria-current:text-brand-text"
            >
              {file}
            </li>
          ))}
        </ul>
        <ResizablePanels
          label="Height of the query"
          storageKey="demo-query"
          orientation="vertical"
          defaultSize={52}
          min={25}
          max={75}
        >
          <pre className="h-full overflow-auto bg-sunken p-4 font-mono text-sm">{query}</pre>
          <div className="h-full overflow-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium">harbour</th>
                  <th className="px-4 py-2 text-right font-medium">nights</th>
                  <th className="px-4 py-2 text-right font-medium">late</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {rows.map(([harbour, nights, late]) => (
                  <tr key={harbour} className="border-border border-t">
                    <td className="px-4 py-2">{harbour}</td>
                    <td className="px-4 py-2 text-right">{nights}</td>
                    <td className="px-4 py-2 text-right">{late}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ResizablePanels>
      </ResizablePanels>
    </div>
  )
}
