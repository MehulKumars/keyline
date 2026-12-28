import { Stepper } from '@/components/ui/stepper'

const steps = [
  { title: 'Address', description: 'Where it goes' },
  { title: 'Delivery', description: 'Pick a day' },
  { title: 'Payment', description: 'Card or UPI' },
  { title: 'Review' },
]

export function Checkout() {
  return <Stepper className="max-w-2xl" steps={steps} current={2} />
}

export function Vertical() {
  return <Stepper orientation="vertical" steps={steps} current={1} />
}
