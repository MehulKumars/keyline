import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { MissingPage } from '@/components/blocks/missing-page'
import { NotFoundArt } from '@/components/illustrations/not-found'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

const pages = [
  { label: 'Opening hours', href: '/hours' },
  { label: 'Order for Saturday', href: '/order' },
  { label: 'What is in the bread', href: '/ingredients' },
  { label: 'Where we are', href: '/find-us' },
]

/** The address is nearly right, so it offers the page that was meant. */
export function NearlyRight() {
  return (
    <div className="px-4 py-20 sm:px-6">
      <MissingPage path="/ingredents" pages={pages} />
    </div>
  )
}

/** Nothing is close, so it offers a search and the pages most people want. */
export function WithSearch() {
  return (
    <div className="px-4 py-20 sm:px-6">
      <MissingPage
        path="/2019/christmas-stollen"
        pages={pages}
        media={<NotFoundArt className="mx-auto w-full max-w-72" />}
        search={
          <InputGroup>
            <InputGroupAddon>
              <MagnifyingGlassIcon />
            </InputGroupAddon>
            <InputGroupInput aria-label="Search the bakery" placeholder="Bread, days, places" type="search" />
          </InputGroup>
        }
      />
    </div>
  )
}
