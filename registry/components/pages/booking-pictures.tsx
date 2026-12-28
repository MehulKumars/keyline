import { cn } from '@/lib/cn'

/** A darkroom bench under its safelight: enlarger, trays and prints on a line. Theme colours only. */
export function DarkroomBench({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 40 1200 520"
      role="img"
      aria-label="A darkroom bench with an enlarger, three trays and prints drying on a line"
      preserveAspectRatio="xMidYMid slice"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('block size-full bg-sunken', className)}
    >
      <path d="M850 0 560 520h580Z" className="fill-brand-soft" />
      <path d="M0 520h1200v120H0z" className="fill-secondary" />
      <path d="M0 520h1200" className="stroke-foreground" strokeWidth="5" />

      <path d="M850 0v54" className="stroke-foreground" strokeWidth="5" />
      <path d="M800 92c0-52 100-52 100 0Z" className="fill-foreground" />
      <path d="M814 92h72c0 34-72 34-72 0Z" className="fill-brand" />

      <path d="M-10 118c170 44 480 44 730-6" fill="none" className="stroke-foreground" strokeWidth="4" />
      {[
        [34, 138, 3],
        [410, 150, -2],
        [562, 138, 2],
      ].map(([x = 0, y = 0, turn = 0], i) => (
        <g key={x} transform={`rotate(${turn} ${x} ${y})`}>
          <rect
            x={x}
            y={y}
            width="112"
            height="146"
            className="fill-card stroke-foreground"
            strokeWidth="4"
          />
          <rect x={x + 12} y={y + 12} width="88" height="108" className="fill-secondary" />
          {i === 0 && (
            <path d={`M${x + 12} ${y + 120}l34-52 22 26 14-18 18 44Z`} className="fill-foreground" />
          )}
          {i === 1 && (
            <>
              <circle cx={x + 56} cy={y + 54} r="20" className="fill-foreground" />
              <path d={`M${x + 20} ${y + 120}c4-46 68-46 72 0Z`} className="fill-foreground" />
            </>
          )}
          {i === 2 && (
            <path
              d={`M${x + 12} ${y + 92}h88M${x + 12} ${y + 104}h88M${x + 56} ${y + 88}V${y + 40}l26 40Z`}
              className="fill-foreground stroke-foreground"
              strokeWidth="4"
            />
          )}
          <rect x={x + 50} y={y - 14} width="12" height="26" rx="3" className="fill-brand" />
        </g>
      ))}

      <g className="stroke-foreground" strokeWidth="5">
        <rect x="150" y="496" width="230" height="24" className="fill-card" />
        <path d="M344 496V250" strokeWidth="16" />
        <path d="M344 330H262" strokeWidth="12" />
        <path d="M204 262h84l-10 92h-64Z" className="fill-foreground" />
        <path d="M222 354h48v26h-48z" className="fill-card" />
        <path d="M232 380h28v18h-28z" className="fill-foreground" />
      </g>
      <path d="m246 400-58 94h116Z" className="fill-brand-line" />

      {[590, 770, 950].map((x, i) => (
        <g key={x} className="stroke-foreground" strokeWidth="5">
          <path d={`M${x} 474h156l-14 46H${x + 14}Z`} className="fill-card" />
          <path
            d={`M${x + 8} 488h140`}
            className={i === 0 ? 'stroke-brand' : 'stroke-border-strong'}
            strokeWidth="7"
          />
        </g>
      ))}
      <path d="m690 486 46-74M700 488l46-72" className="stroke-foreground" strokeWidth="5" />
    </svg>
  )
}
