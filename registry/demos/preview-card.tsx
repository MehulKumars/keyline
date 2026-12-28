import { PreviewCard, PreviewCardContent, PreviewCardTrigger } from '@/components/ui/preview-card'

export function LinkInText() {
  return (
    <p className="max-w-[65ch] text-base">
      The bread follows the method in{' '}
      <PreviewCard>
        <PreviewCardTrigger
          href="#overnight-dough"
          className="text-brand-text underline decoration-brand-line underline-offset-4"
        >
          Overnight dough
        </PreviewCardTrigger>
        <PreviewCardContent>
          <p className="font-semibold">Overnight dough</p>
          <p className="text-muted-foreground">
            Mix in the evening, shape in the morning. 20 minutes of work across 14 hours.
          </p>
        </PreviewCardContent>
      </PreviewCard>
      , so start the night before.
    </p>
  )
}
