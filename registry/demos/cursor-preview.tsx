import { CursorPreview, CursorPreviewItem } from '@/components/motion/cursor-preview'

const mouldings = [
  {
    name: 'Ogee',
    use: 'Door frames in houses from before 1910',
    price: '€7.20',
    path: 'M50 118V32h56v8c30 0 20 40 50 40h8v38Z',
  },
  {
    name: 'Ovolo',
    use: 'Window bars and the edge of shelves',
    price: '€5.80',
    path: 'M50 118V32h62v8a42 42 0 0 1 42 42h10v36Z',
  },
  {
    name: 'Cove',
    use: 'Between wall and ceiling',
    price: '€6.10',
    path: 'M50 118V32h62v8a42 42 0 0 0 42 42h10v36Z',
  },
  {
    name: 'Bullnose',
    use: 'Stair treads and window sills',
    price: '€4.90',
    path: 'M50 118V32h72a43 43 0 0 1 0 86Z',
  },
  {
    name: 'Chamfer',
    use: 'Skirting that should not collect dust',
    price: '€3.60',
    path: 'M50 118V32h70l44 34v52Z',
  },
]

function Section({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true" className="bg-brand-soft">
      <path d={path} className="fill-card stroke-foreground" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M50 128v10M164 128v10M50 133h114" className="fill-none stroke-muted-foreground" />
      <path
        d="M62 46h30M62 60h40M62 74h50M62 88h62M62 102h84"
        className="fill-none stroke-input"
        strokeWidth="1.5"
      />
    </svg>
  )
}

/** Few people know these by name, everybody knows them by their shape. */
export function Mouldings() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <h3 className="font-semibold text-lg">Mouldings, cut to length</h3>
      <CursorPreview>
        {mouldings.map((m) => (
          <CursorPreviewItem
            key={m.name}
            href={`#${m.name.toLowerCase()}`}
            preview={<Section path={m.path} />}
          >
            <span className="flex items-baseline justify-between gap-4">
              <span className="font-medium">{m.name}</span>
              <span className="text-muted-foreground text-sm tabular-nums">{m.price} a metre</span>
            </span>
            <span className="block text-muted-foreground text-sm">{m.use}</span>
          </CursorPreviewItem>
        ))}
      </CursorPreview>
    </div>
  )
}
