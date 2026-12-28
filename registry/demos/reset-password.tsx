import { NewPassword, ResetPassword } from '@/components/blocks/reset-password'

const wait = () => new Promise((done) => setTimeout(done, 700))

export function AskForLink() {
  return <ResetPassword onSend={wait} defaultEmail="orders@example.com" signInHref="#sign-in" />
}

export function LinkSent() {
  return <ResetPassword onSend={wait} defaultEmail="orders@example.com" defaultSent />
}

export function ChooseNewOne() {
  return (
    <NewPassword
      email="orders@example.com"
      onSave={async (password) => {
        await wait()
        return password.toLowerCase().includes('bakery')
          ? 'This one appears in lists of leaked passwords. Choose another.'
          : undefined
      }}
    />
  )
}

export function OldLink() {
  return <NewPassword email="orders@example.com" onSave={async () => undefined} expired />
}
