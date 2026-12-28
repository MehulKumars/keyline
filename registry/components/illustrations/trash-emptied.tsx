import { Illustration, type IllustrationProps } from '@/lib/illustration'

const BIN = 'M-26-16H26l-4.2 40a3 3 0 0 1-3 3h-37.6a3 3 0 0 1-3-3z'

export function TrashEmptiedArt(props: IllustrationProps) {
  return (
    <Illustration
      ground="circle"
      plate={<path d={BIN} transform="translate(72 50) rotate(135)" />}
      {...props}
    >
      <g transform="translate(72 50) rotate(135)">
        <path d={BIN} />
        <rect x="-31" y="-25" width="62" height="9" rx="3" />
        <path d="M-10 35v6M0 35v6M10 35v6" />
      </g>
      <path
        d="M-12-6l1.5 22M0-6v22M12-6l-1.5 22"
        transform="translate(76 54) rotate(135)"
        className="stroke-brand-foreground"
      />
      {/* The last one to fall out. */}
      <path d="M109 100l-4-9 6-9 11-1 6 8-3 11zM111 82l6 9 11-2M64 100h72" />
    </Illustration>
  )
}
