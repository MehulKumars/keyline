import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function EmptyFolderArt(props: IllustrationProps) {
  return (
    <Illustration
      ground="flat"
      plate={<path d="M50 54h84a3 3 0 0 1 3 4l-12 39a4 4 0 0 1-4 3H34z" />}
      {...props}
    >
      <path d="M50 54h84a3 3 0 0 1 3 4l-12 39a4 4 0 0 1-4 3H34z" />
      <path d="M34 100V34a4 4 0 0 1 4-4h22a4 4 0 0 1 3 1.5L69 40h47a4 4 0 0 1 4 4v10" />
      {/* A moth was the only thing in it. */}
      <path d="M82 31c0-13 12-15 16-8s9 6 13-1" strokeDasharray=".1 5.8" />
      <path d="M121 20c-7-2-9-13-3-13 5 0 4 8 3 13zM121 20c1-7 9-12 12-7s-6 7-12 7z" />
    </Illustration>
  )
}
