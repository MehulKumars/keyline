import { MessageSentArt } from '@/components/illustrations/message-sent'
import { Button } from '@/components/ui/button'
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from '@/components/ui/empty'

export function QuestionSent() {
  return (
    <Empty>
      <MessageSentArt className="mb-3" />
      <EmptyTitle>Your question is with the workshop</EmptyTitle>
      <EmptyDescription>
        Hanne reads the post every morning at eight. She will write to the address you left, usually on the
        same day.
      </EmptyDescription>
      <EmptyActions>
        <Button variant="outline">Read my message again</Button>
      </EmptyActions>
    </Empty>
  )
}
