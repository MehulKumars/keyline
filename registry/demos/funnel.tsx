import { Funnel } from '@/components/ui/funnel'

export function BikeRental() {
  return (
    <Funnel
      className="max-w-xl"
      label="Bike hire, from search to ride"
      unit="visitors"
      steps={[
        { name: 'Searched for dates', value: 4820, lost: 'saw no free bike' },
        { name: 'Picked a bike', value: 3390, lost: 'left at the deposit' },
        { name: 'Paid the deposit', value: 1614, lost: 'cancelled' },
        { name: 'Collected the bike', value: 1502 },
      ]}
    />
  )
}

export function NothingYet() {
  return <Funnel className="max-w-md" label="Bike hire, from search to ride" unit="visitors" steps={[]} />
}
