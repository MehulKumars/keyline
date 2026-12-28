import { Button } from '@/components/ui/button'
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/components/ui/item'
import { PhoneFrame } from '@/components/ui/safe-area'
import { ScreenHeader } from '@/components/ui/screen-header'

const loans = [
  ['The Summer Book', 'Tove Jansson', 'Due tomorrow'],
  ['A Field Guide to Lichens', 'Frank Dobson', 'Due Friday'],
  ['Hand drill, 18 volt', 'Tool shelf, box 4', 'Due Friday'],
  ['Pastoralia', 'George Saunders', '9 January'],
  ['Bread from a Cold Kitchen', 'Reserved by someone else', '9 January'],
  ['The Years', 'Annie Ernaux', '12 January'],
  ['Sewing machine', 'Tool shelf, box 11', '14 January'],
  ['Maps of the Drowned Valley', 'Reading room copy', '14 January'],
  ['Night Train to the Coast', 'Audio, 8 hours', '20 January'],
  ['Weather for Sailors', 'Third edition', '20 January'],
] as const

function Loans() {
  return (
    <ItemGroup className="px-5 pb-10">
      {loans.map(([name, by, due]) => (
        <Item key={name}>
          <ItemContent>
            <ItemTitle>{name}</ItemTitle>
            <ItemDescription>{by}</ItemDescription>
          </ItemContent>
          <span className="shrink-0 text-muted-foreground text-sm">{due}</span>
        </Item>
      ))}
    </ItemGroup>
  )
}

/** Scroll the list: the large title shrinks into the bar. */
export function LibraryLoans() {
  return (
    <PhoneFrame>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <ScreenHeader
          title="On loan"
          description="10 things, 1 due tomorrow"
          backLabel="Library"
          onBack={() => {}}
          action={
            <Button variant="ghost" size="sm" className="hit-area text-brand-text">
              Renew all
            </Button>
          }
        />
        <Loans />
      </div>
    </PhoneFrame>
  )
}

/** A long title wraps while it is large and is cut only in the bar. */
export function LongTitle() {
  return (
    <PhoneFrame>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <ScreenHeader
          title="Everything borrowed for the summer house"
          backLabel="Shared shelves of the reading group"
          onBack={() => {}}
        />
        <Loans />
      </div>
    </PhoneFrame>
  )
}
