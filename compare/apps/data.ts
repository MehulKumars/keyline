/** The same small shop in every library, so that only the library differs. */
export interface Order {
  id: string
  who: string
  what: string
  state: State
  total: string
}
export const states = ['New', 'Baking', 'Ready', 'Late'] as const
export type State = (typeof states)[number]
const people = [
  'Ida Holm',
  'Rafi Khan',
  'Mara Ruiz',
  'Jon Berg',
  'Asha Nair',
  'Tom Cole',
  'Lea Roth',
  'Sam Otis',
]
const things = [
  'Rye loaf',
  'Plum cake',
  'Six buns',
  'Sourdough',
  'Nut tart',
  'Baguettes',
  'Milk bread',
  'Focaccia',
]
export const make = (count: number): Order[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `${1001 + i}`,
    who: people[i % 8] as string,
    what: things[(i * 3) % 8] as string,
    state: states[i % 4] as State,
    total: `€${(8 + ((i * 7) % 23)).toFixed(2)}`,
  }))
export const orders = make(8)
export const sizes = ['Small', 'Medium', 'Large']
export const pickup = ['Morning', 'Noon', 'Evening']
