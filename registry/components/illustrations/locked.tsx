import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function LockedArt(props: IllustrationProps) {
  return (
    <Illustration ground="square" plate={<rect x="48" y="50" width="64" height="50" rx="5" />} {...props}>
      <rect x="48" y="50" width="64" height="50" rx="5" />
      <path d="M60 50V38a20 20 0 0 1 40 0v12" />
      <path d="M82 81v10M87 76a5 5 0 1 1-10 0 5 5 0 0 1 10 0z" className="stroke-brand-foreground" />
    </Illustration>
  )
}
