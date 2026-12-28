import { SettingsPage } from '@/components/pages/settings-page'

const wait = () => new Promise<undefined>((done) => setTimeout(() => done(undefined), 700))
/** Stand-ins for your own server. */
const server = { onSave: wait, onInvite: wait, onResend: wait }

/** Change two things and switch the topic: the bar still knows. Empty the name and save to see it refuse. */
export function BoatSettings() {
  return <SettingsPage {...server} />
}

export function SavingFails() {
  return (
    <SettingsPage
      {...server}
      defaultTab="alarms"
      onSave={async () => 'Not saved, the connection dropped. Your changes are still here.'}
    />
  )
}

export function CrewList() {
  return <SettingsPage {...server} defaultTab="crew" />
}

export function Loading() {
  return <SettingsPage state="loading" />
}

export function DidNotLoad() {
  return <SettingsPage state="error" />
}
