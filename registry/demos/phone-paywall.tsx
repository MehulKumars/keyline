import { PhoneStage } from '@/components/blocks/phone-stage'
import { PhonePaywall, PhonePaywallScreens } from '@/components/pages/phone-paywall'

export function FreeOrPlus() {
  return <PhonePaywallScreens />
}

/** Looked for an old purchase, and there is none. */
export function NothingToRestore() {
  return (
    <PhoneStage
      screens={[
        { label: 'No earlier purchase', render: () => <PhonePaywall state="nothing-to-restore" /> },
        { label: 'Waiting for the store', render: () => <PhonePaywall state="buying" /> },
      ]}
    />
  )
}
