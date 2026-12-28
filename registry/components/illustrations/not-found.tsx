import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function NotFoundArt(props: IllustrationProps) {
  return (
    <Illustration ground="circle" plate={<path d="M54 26h62l14 11-14 11H54z" />} {...props}>
      <path d="M54 26h62l14 11-14 11H54z" />
      <path d="M106 56H44L30 67l14 11h62z" />
      <path d="M80 26V16M80 48v8M80 78v22M64 100h32" />
    </Illustration>
  )
}
