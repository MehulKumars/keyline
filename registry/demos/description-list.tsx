import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'

export function Order() {
  return (
    <DescriptionList className="max-w-lg">
      <DescriptionItem term="Order">HB-20481</DescriptionItem>
      <DescriptionItem term="Customer">Priya Raman</DescriptionItem>
      <DescriptionItem term="Deliver to">14 Lakeview Road, Koregaon Park, Pune 411001</DescriptionItem>
      <DescriptionItem term="Total">₹12,48,500.00</DescriptionItem>
      <DescriptionItem term="Payment reference">pay_9fK2LmQx7Tz4VbN8cR1sWd6HjY3eAo5P</DescriptionItem>
    </DescriptionList>
  )
}

export function Server() {
  return (
    <DescriptionList layout="grid" className="max-w-xl">
      <DescriptionItem term="Region">Mumbai</DescriptionItem>
      <DescriptionItem term="Memory">8 GB</DescriptionItem>
      <DescriptionItem term="Uptime">41 days</DescriptionItem>
      <DescriptionItem term="Last deploy">Today, 09:14</DescriptionItem>
    </DescriptionList>
  )
}
