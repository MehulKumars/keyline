import { ChatPage } from '@/components/pages/chat-page'

/** Click a number in the answer to read the passage it came from. */
export function CooperativeMinutes() {
  return <ChatPage defaultPassage="p2" />
}

export function FirstQuestion() {
  return <ChatPage state="empty" />
}

export function Loading() {
  return <ChatPage state="loading" />
}

export function AnswersDown() {
  return <ChatPage state="error" />
}
