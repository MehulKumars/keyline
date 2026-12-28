import { ScatterChart } from '@/components/ui/scatter-chart'

const beans: [string, number, number, string][] = [
  ['Kochere', 14.5, 87.5, 'Washed'],
  ['Huila', 11, 85, 'Washed'],
  ['Nyeri AA', 19, 90, 'Washed'],
  ['Antigua', 12.5, 85.5, 'Washed'],
  ['Tarrazu', 13, 86.5, 'Washed'],
  ['Cajamarca', 9.5, 84.5, 'Washed'],
  ['Santa Rosa', 10, 83.5, 'Washed'],
  ['Rwamagana', 12, 87, 'Washed'],
  ['Cerrado', 8, 82.5, 'Natural'],
  ['Guji', 16, 89, 'Natural'],
  ['Sidama', 15, 87, 'Natural'],
  ['Sul de Minas', 8.5, 83, 'Natural'],
  ['Yirgacheffe', 17, 88, 'Natural'],
  ['Harrar', 13.5, 84, 'Natural'],
  ['Chikmagalur', 9, 86.5, 'Natural'],
  ['Kona', 24, 86, 'Washed'],
]

export function CoffeePrices() {
  return (
    <ScatterChart
      className="max-w-2xl"
      label="Tasting score against price for 16 coffees"
      xLabel="Price for 250 g, euro"
      yLabel="Tasting score"
      named={['Kona', 'Chikmagalur']}
      points={beans.map(([name, x, y, group]) => ({ name, x, y, group }))}
    />
  )
}
