import { PhoneApp, PhoneScreens } from '@/components/pages/phone-app'

/** The three share one state: bring a dish in the middle, and its shopping appears on the right. */
export function ThreeScreens() {
  return <PhoneScreens />
}

/** The app itself. Its bar is at the bottom on a phone and at the side on a wide window. */
export function OnAPhone() {
  return <PhoneApp />
}

export function NothingPlanned() {
  return <PhoneApp state="empty" />
}

export function Loading() {
  return <PhoneApp state="loading" />
}

export function Offline() {
  return <PhoneApp state="error" />
}
