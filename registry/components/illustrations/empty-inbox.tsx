import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function EmptyInboxArt(props: IllustrationProps) {
  return (
    <Illustration
      ground="flat"
      plate={<path d="M36 66h26l6 12h24l6-12h26v30a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4z" />}
      {...props}
    >
      <path d="M36 66h26l6 12h24l6-12h26v30a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4z" />
      <path d="m36 66 12-24h64l12 24" />
      {/* Nothing has come for a while, so a bird has moved in. */}
      <path d="M78 20h32a16 16 0 0 1-32 0zM78 20l-9-7M94 20a8 8 0 0 1 15.5-3l8 3h-7.5M94 36v6M102 14.5v.1" />
    </Illustration>
  )
}
