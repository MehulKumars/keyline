import { HelpPage } from '@/components/pages/help-page'

/** Type "cancel": it finds pages by the words people use, not only by title. */
export function KilnQueue() {
  return <HelpPage />
}

/** While someone is looking for something. */
export function Searching() {
  return <HelpPage search="remove" />
}

/** A word nobody wrote a page about. */
export function NothingFound() {
  return <HelpPage search="glaze recipe" />
}
