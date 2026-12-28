import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function AllDoneArt(props: IllustrationProps) {
  return (
    <Illustration ground="upright" plate={<circle cx="108" cy="78" r="20" />} {...props}>
      <path d="M86 100H52a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4h52a4 4 0 0 1 4 4v28" />
      <path d="M62 38h.1M72 38h22M62 54h.1M72 54h14M62 70h.1M72 70h8" />
      <circle cx="108" cy="78" r="20" />
      <path d="m101 81 6 7 12-13" className="stroke-brand-foreground" />
    </Illustration>
  )
}
