import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function UnderRepairArt(props: IllustrationProps) {
  return (
    <Illustration
      ground="flat"
      plate={
        <path d="M44 48h20L42 70H31a3 3 0 0 1-3-3v-3zM84 48h20L82 70H62zM124 48h5a3 3 0 0 1 3 3v11l-8 8h-22z" />
      }
      {...props}
    >
      <rect x="28" y="48" width="104" height="22" rx="3" />
      <path d="M64 48 42 70M84 48 62 70M104 48 82 70M124 48l-22 22M44 48 28 64M132 62l-8 8" />
      <path d="M44 48V38M116 48V38M44 70v30M116 70v30M34 100h20M106 100h20" />
      <path d="M36 38a8 8 0 0 1 16 0zM108 38a8 8 0 0 1 16 0z" />
    </Illustration>
  )
}
