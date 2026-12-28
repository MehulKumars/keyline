import { SearchPage } from '@/components/pages/search-page'

/** Search for "varnsh" to see a guess. Arrow keys walk from the field into the results. */
export function BoatyardSearch() {
  return <SearchPage />
}

export function NothingFound() {
  return <SearchPage defaultQuery="varnsh" />
}

export function BeforeTyping() {
  return <SearchPage defaultQuery="" />
}

export function NotAnswering() {
  return <SearchPage state="error" />
}
