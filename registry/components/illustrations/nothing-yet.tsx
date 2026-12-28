import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function NothingYetArt(props: IllustrationProps) {
  return (
    <Illustration
      ground="circle"
      plate={<path d="M57 70h46l-5 27a3 3 0 0 1-3 3H65a3 3 0 0 1-3-3z" />}
      {...props}
    >
      <rect x="52" y="58" width="56" height="12" rx="3" />
      <path d="M57 70l5 27a3 3 0 0 0 3 3h30a3 3 0 0 0 3-3l5-27M38 100h84" />
      {/* The seed is in and it has a name. That is all so far. */}
      <g transform="rotate(15 80 58)">
        <path d="M80 57V46M71 34h18" />
        <rect x="60" y="22" width="40" height="24" rx="3" />
      </g>
    </Illustration>
  )
}
