import { Illustration, type IllustrationProps } from '@/lib/illustration'

export function WaitingApprovalArt(props: IllustrationProps) {
  return (
    <Illustration
      ground="circle"
      plate={
        <>
          <circle cx="116" cy="54" r="13" />
          <rect x="96" y="88" width="40" height="12" rx="3" />
        </>
      }
      {...props}
    >
      <rect x="26" y="22" width="58" height="78" rx="4" />
      <path d="M38 38h34M38 50h20" />
      {/* The place for the stamp of All done, still open. */}
      <circle cx="64" cy="78" r="12" strokeDasharray="5 7.57" />
      <circle cx="116" cy="54" r="13" />
      <path d="M111 88l2-21.3M121 88l-2-21.3" />
      <rect x="96" y="88" width="40" height="12" rx="3" />
      <path d="M113 58a7 7 0 0 1 7-7" className="stroke-brand-foreground" />
    </Illustration>
  )
}
