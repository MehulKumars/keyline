import { InboxPage } from '@/components/pages/inbox-page'

/** Click the list once, then use the up and down keys, E and R. */
export function MapEditorMail() {
  return <InboxPage />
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
