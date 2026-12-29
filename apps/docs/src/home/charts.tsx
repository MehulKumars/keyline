import { BakerySales } from '@/demos/bar-list'
import { VegetableBoxes } from '@/demos/cohort-table'
import { Traffic } from '@/demos/donut-chart'
import { BikeRental } from '@/demos/funnel'
import { HalfYear } from '@/demos/heatmap'
import { Orders } from '@/demos/line-chart'
import { CanteenQueue } from '@/demos/range-chart'
import { SeatsSold } from '@/demos/ring'
import { CoffeePrices } from '@/demos/scatter-chart'
import { KitchenRefit } from '@/demos/timeline-chart'
import { ChapterSection } from './chapter'
import { Every } from './every'
import { Sheet, Tile } from './tile'

export default function Charts() {
  return (
    <ChapterSection id="charts">
      <Sheet>
        <Tile name="line-chart" className="md:col-span-6">
          <Orders />
        </Tile>
        <Tile name="range-chart" className="md:col-span-6">
          <CanteenQueue />
        </Tile>
        <Tile name="bar-list" className="md:col-span-3 xl:col-span-4 xl:row-span-2">
          <BakerySales />
        </Tile>
        <Tile name="donut-chart" className="md:col-span-3 xl:col-span-4 xl:row-span-2">
          <Traffic />
        </Tile>
        <Tile name="ring" className="max-md:hidden md:col-span-3 xl:col-span-4">
          <SeatsSold />
        </Tile>
        <Tile name="heatmap" className="md:col-span-3 xl:col-span-4">
          <HalfYear />
        </Tile>
        <Tile name="timeline-chart" className="max-md:hidden md:col-span-6 xl:col-span-7">
          <KitchenRefit />
        </Tile>
        <Tile name="funnel" className="md:col-span-6 xl:col-span-5">
          <BikeRental />
        </Tile>
        <Tile name="scatter-chart" className="max-md:hidden md:col-span-6 xl:col-span-5">
          <CoffeePrices />
        </Tile>
        <Tile name="cohort-table" className="max-md:hidden md:col-span-6 xl:col-span-7">
          <VegetableBoxes />
        </Tile>
      </Sheet>
      <Every of="charts" first="line-chart" />
    </ChapterSection>
  )
}
