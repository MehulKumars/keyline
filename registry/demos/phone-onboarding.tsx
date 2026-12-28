import { PhoneStage } from '@/components/blocks/phone-stage'
import { PhoneOnboarding, PhoneOnboardingScreens } from '@/components/pages/phone-onboarding'

/** Plants, days, water. By the end there is a plan and one plant has been watered. */
export function PlantsOnASill() {
  return <PhoneOnboardingScreens />
}

/** How it opens: an empty sill. */
export function FromTheStart() {
  return <PhoneStage screens={[{ label: 'The first look', render: () => <PhoneOnboarding /> }]} />
}
