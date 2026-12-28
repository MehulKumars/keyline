import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function ReadingFileArt(props: IllustrationProps) {
  return (
    <Illustration
      ground="circle"
      plate={
        <>
          <circle cx="56" cy="64" r="17" />
          <circle cx="104" cy="64" r="17" />
        </>
      }
      {...props}
    >
      <path d="M96 14H50a4 4 0 0 0-4 4v32.2M46 77.8V96a4 4 0 0 0 4 4h60a4 4 0 0 0 4-4V77.8M114 50.2V32L96 14v14a4 4 0 0 0 4 4h14" />
      <path d="M58 27h24M58 38h36" />
      <circle cx="56" cy="64" r="17" />
      <circle cx="104" cy="64" r="17" />
      <path d="M72.5 60a8 8 0 0 1 15 0M39.3 61l-8-5M120.7 61l8-5" />
      <path d="M52 68h16M100 68h10" className="stroke-brand-foreground" />
      {/* Not read yet. */}
      <path d="M62 90h36" strokeDasharray=".1 6" />
    </Illustration>
  )
}
