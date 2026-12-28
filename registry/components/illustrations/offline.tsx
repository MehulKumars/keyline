import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function OfflineArt(props: IllustrationProps) {
  return (
    <Illustration ground="circle" plate={<rect x="40" y="42" width="28" height="36" rx="4" />} {...props}>
      <rect x="40" y="42" width="28" height="36" rx="4" />
      <path d="M68 52h10M68 68h10" />
      <rect x="94" y="42" width="30" height="36" rx="4" />
      <path d="M94 52h8M94 68h8" />
      <path d="M40 60H30a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h14M124 60h6a8 8 0 0 0 8-8V28a8 8 0 0 0-8-8h-14" />
    </Illustration>
  )
}
