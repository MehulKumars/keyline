import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function SomethingBrokeArt(props: IllustrationProps) {
  return (
    <Illustration
      ground="flat"
      plate={
        <>
          <path d="M30 60h48l-5 6 6 5-6 6H30z" />
          <path d="m92 42 40 23-10 17-40-23 7-2-2-7z" />
        </>
      }
      {...props}
    >
      <path d="M30 60h48l-5 6 6 5-6 6H30zM30 60 14 68.5 30 77M22 64.5v8" />
      <path d="m92 42 40 23-10 17-40-23 7-2-2-7z" />
      <path d="M118 57l-10 17" className="stroke-brand-foreground" />
      <path d="m86 30-3-9M98 30l3-9M78 38l-9-4M24 100h112" />
    </Illustration>
  )
}
