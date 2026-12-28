import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function PaymentReceivedArt(props: IllustrationProps) {
  return (
    <Illustration ground="circle" plate={<rect x="50" y="42" width="60" height="58" rx="5" />} {...props}>
      <rect x="50" y="42" width="60" height="58" rx="5" />
      {/* The receipt, torn off along the teeth. */}
      <path d="M62 42V14l4.5 4 4.5-4 4.5 4 4.5-4 4.5 4 4.5-4 4.5 4 4.5-4v28M71 30h14" />
      <path
        d="M64 53h40v22H64zM77 64l5 5 10-10M70 85h.1M84 85h.1M98 85h.1M70 95h.1M84 95h.1M98 95h.1"
        className="stroke-brand-foreground"
      />
    </Illustration>
  )
}
