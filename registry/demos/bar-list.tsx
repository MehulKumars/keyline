import { BarList } from '@/components/ui/bar-list'

export function BakerySales() {
  return (
    <BarList
      className="max-w-2xl"
      label="Loaves sold in March"
      unit="loaves"
      limit={6}
      items={[
        { name: 'Country sourdough', value: 1842 },
        { name: 'Seeded rye', value: 1210 },
        { name: 'Milk bread, sliced', value: 964 },
        { name: 'Baguette', value: 911 },
        { name: 'Olive and rosemary focaccia, whole tray', value: 418 },
        { name: 'Spelt tin loaf', value: 377 },
        { name: 'Walnut and fig', value: 162 },
        { name: 'Gluten free oat', value: 121 },
        { name: 'Potato bun, box of six', value: 96 },
      ]}
    />
  )
}

export function PagesAsLinks() {
  return (
    <BarList
      className="max-w-sm"
      label="Views by help page"
      unit="views"
      items={[
        { name: 'Change the delivery address', value: 3120, href: '#delivery-address' },
        { name: 'Return something', value: 2875, href: '#returns' },
        { name: 'Pay by invoice', value: 640, href: '#invoice' },
        { name: 'Delete an account', value: 18, href: '#delete' },
      ]}
    />
  )
}

export function NothingYet() {
  return <BarList className="max-w-sm" label="Views by help page" unit="views" items={[]} />
}
