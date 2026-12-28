import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function NoResultsArt(props: IllustrationProps) {
  return (
    <Illustration ground="circle" plate={<circle cx="92" cy="64" r="26" />} {...props}>
      {/* What was looked for is only an outline. */}
      <path d="M94 32V22a4 4 0 0 0-4-4H38a4 4 0 0 0-4 4v52a4 4 0 0 0 4 4h26" strokeDasharray="6 7" />
      <circle cx="92" cy="64" r="26" />
      <path d="m111 83 19 19" />
      <path d="M80 66a16 16 0 0 1 16-15" className="stroke-brand-foreground" />
    </Illustration>
  )
}
