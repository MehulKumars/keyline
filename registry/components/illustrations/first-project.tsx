import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function FirstProjectArt(props: IllustrationProps) {
  return (
    <Illustration ground="circle" plate={<path d="m122 22 12 12-46 46-16 4 4-16z" />} {...props}>
      <path d="M134 62v34a4 4 0 0 1-4 4H30a4 4 0 0 1-4-4V32a4 4 0 0 1 4-4h64" />
      <path d="m122 22 12 12-46 46-16 4 4-16z" />
      <path d="M72 84c-10 8-20-10-30 0" />
      <path d="m116 36 8 8M80 73l7 7" className="stroke-brand-foreground" />
    </Illustration>
  )
}
