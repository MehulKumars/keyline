import { SmallMultiples } from '@/components/ui/small-multiples'

const shops: [string, number[]][] = [
  ['Harbour Street', [410, 420, 405, 430, 460, 520, 610, 700]],
  ['Old Market', [620, 610, 640, 600, 590, 610, 600, 620]],
  ['Station', [530, 540, 560, 550, 500, 420, 380, 360]],
  ['University', [300, 460, 480, 470, 210, 190, 180, 420]],
  ['Riverside', [220, 240, 230, 260, 300, 340, 350, 330]],
  ['Airport, arrivals hall', [390, 380, 400, 420, 450, 480, 500, 490]],
  ['Hospital', [280, 280, 290, 270, 280, 290, 280, 285]],
  ['Northgate', [150, 140, 160, 150, 130, 120, 110, 90]],
]

export function CoffeeCarts() {
  return (
    <SmallMultiples
      className="max-w-4xl"
      label="Cups sold per week by cart"
      highlight="Harbour Street"
      x={['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8']}
      series={shops.map(([name, data]) => ({ name, data }))}
    />
  )
}
