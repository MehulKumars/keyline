import { SettingsPage } from '@/components/pages/settings-page'

/** Change two things and switch the topic: the bar still knows. Empty the name and save to see it refuse. */
export function BoatSettings() {
  return <SettingsPage />
}

export function SavingFails() {
  return (
    <SettingsPage
      defaultTab="alarms"
      onSave={async () => 'Not saved, the connection dropped. Your changes are still here.'}
    />
  )
}

export function CrewList() {
  return <SettingsPage defaultTab="crew" />
}

export function Loading() {
  return <SettingsPage state="loading" />
}

export function DidNotLoad() {
  return <SettingsPage state="error" />
}
