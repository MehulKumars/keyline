import { Button } from '@/components/ui/button'
import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'
import { PhoneFrame, SafeArea } from '@/components/ui/safe-area'

/** A colour that reaches the edges of the glass, with words and buttons that do not. */
export function FerryTicket() {
  return (
    <PhoneFrame time="16:52">
      <SafeArea edge={['top']} className="bg-brand-soft px-5 pb-8">
        <p className="pt-6 text-sm">Car deck opens at 17:10</p>
        <h1 className="type-display pt-1 text-4xl">Tarbert to Portavadie</h1>
      </SafeArea>
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <DescriptionList>
          <DescriptionItem label="Leaves">Today, 17:30</DescriptionItem>
          <DescriptionItem label="Lane">3, behind the blue sign</DescriptionItem>
          <DescriptionItem label="On board">1 van, 2 adults, 1 dog</DescriptionItem>
          <DescriptionItem label="Crossing">25 minutes</DescriptionItem>
        </DescriptionList>
      </div>
      <SafeArea edge={['bottom']} min="1rem" className="border-t px-5 pt-3">
        <Button size="lg" className="mb-3 w-full">
          Show boarding code
        </Button>
      </SafeArea>
    </PhoneFrame>
  )
}
