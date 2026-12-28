import { Combobox } from '@/components/ui/combobox'

const cities = [
  'Ahmedabad',
  'Bengaluru',
  'Chennai',
  'Delhi',
  'Guwahati',
  'Hyderabad',
  'Indore',
  'Jaipur',
  'Kochi',
  'Kolkata',
  'Mumbai',
  'Pune',
].map((c) => ({ value: c.toLowerCase(), label: c }))
const tags = ['Vegetarian', 'Vegan', 'No nuts', 'Gluten free', 'Jain', 'Low salt'].map((t) => ({
  value: t,
  label: t,
}))

export function City() {
  return (
    <Combobox
      aria-label="City"
      items={cities}
      placeholder="Search cities"
      emptyText="We do not deliver there yet."
      className="max-w-xs"
    />
  )
}

export function Diet() {
  return (
    <Combobox
      multiple
      aria-label="Dietary needs"
      items={tags}
      defaultValue={[tags[0], tags[2], tags[5]].filter((t) => t !== undefined)}
      placeholder="Add dietary needs"
      className="max-w-xs"
    />
  )
}
