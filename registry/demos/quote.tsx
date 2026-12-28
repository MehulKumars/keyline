import { Quote } from '@/components/blocks/quote'
import { Avatar } from '@/components/ui/avatar'

export function WithPicture() {
  return (
    <Quote
      name="Their full name"
      about="What they do, and what they use it for"
      picture={<Avatar name="Full Name" size="lg" />}
    >
      One or two sentences from someone who uses it, about one real day. Replace this with a real one, or
      leave the section out.
    </Quote>
  )
}
