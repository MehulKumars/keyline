import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function MessageSentArt(props: IllustrationProps) {
  return (
    <Illustration ground="circle" plate={<rect x="94" y="38" width="32" height="38" rx="1" />} {...props}>
      <rect x="26" y="28" width="108" height="72" rx="4" />
      <rect x="94" y="38" width="32" height="38" rx="1" />
      {/* The postmark: a ring over the edge of the stamp, and the waves that cancel it. */}
      <circle cx="84" cy="57" r="15" />
      <path d="M38 72h20M38 86h38" />
      <path
        d="M107 54q3-4 6 0t6 0t6 0M107 62q3-4 6 0t6 0t6 0M107 70q3-4 6 0t6 0t6 0"
        className="stroke-brand-foreground"
      />
    </Illustration>
  )
}
