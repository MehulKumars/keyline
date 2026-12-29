import {
  ChefHatIcon,
  CreditCardIcon,
  DeviceMobileIcon,
  PackageIcon,
  ReceiptIcon,
} from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { FlowLines } from '@/components/motion/flow-lines'

function Station({
  id,
  icon,
  name,
  children,
}: {
  id: string
  icon: ReactNode
  name: string
  children: string
}) {
  return (
    <div data-flow={id} className="panel flex items-center gap-3 p-4 [&_svg]:size-6 [&_svg]:shrink-0">
      <span className="text-brand-text">{icon}</span>
      <span className="grid text-sm">
        <span className="font-medium">{name}</span>
        <span className="text-muted-foreground">{children}</span>
      </span>
    </div>
  )
}

/** One order, told in the order it happens. Point at it to hear it again. */
export function OneOrder() {
  return (
    <FlowLines
      className="grid w-full max-w-3xl items-center gap-x-14 gap-y-10 sm:grid-cols-3"
      flows={[
        { from: 'phone', to: 'till' },
        { from: 'till', to: 'kitchen', after: 0.9 },
        { from: 'till', to: 'bank', after: 0.9 },
        { from: 'till', to: 'courier', after: 1.8 },
      ]}
    >
      <Station id="phone" icon={<DeviceMobileIcon />} name="Guest orders">
        From the table or from home
      </Station>
      <Station id="till" icon={<ReceiptIcon />} name="Till">
        Gives it a number
      </Station>
      <div className="grid gap-6">
        <Station id="kitchen" icon={<ChefHatIcon />} name="Kitchen">
          Sees it in a second
        </Station>
        <Station id="bank" icon={<CreditCardIcon />} name="Bank">
          Holds the money
        </Station>
        <Station id="courier" icon={<PackageIcon />} name="Courier">
          Called when it is packed
        </Station>
      </div>
    </FlowLines>
  )
}
