import { InboxPage } from '@/components/pages/inbox-page'

const send = () => new Promise((done) => setTimeout(done, 500))

/** Click the list once, then use the up and down keys, E and R. */
export function MapEditorMail() {
  return <InboxPage onReply={send} />
}

export function Loading() {
  return <InboxPage state="loading" />
}

export function AllAnswered() {
  return <InboxPage state="empty" />
}

export function DidNotLoad() {
  return <InboxPage state="error" />
}
