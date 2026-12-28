import { GoogleLogoIcon } from '@phosphor-icons/react'
import { SignInPage, type SignInPageProps } from '@/components/pages/sign-in-page'

const wait = () => new Promise((done) => setTimeout(done, 700))
const providers = [{ id: 'google', label: 'Continue with Google', icon: <GoogleLogoIcon weight="bold" /> }]

/** Stand-ins for your own server. An address that ends in .test is unknown, a short password is wrong. */
const server: Partial<SignInPageProps> = {
  onEmail: async (email) => {
    await wait()
    return email.endsWith('.test')
      ? { field: 'email', message: 'No account uses this address. Check the spelling, or create one below.' }
      : 'password'
  },
  onPassword: async (_email, password) => {
    await wait()
    return password.length < 8
      ? { field: 'password', message: 'This password does not match. Try again, or ask for a code by email.' }
      : undefined
  },
  onSendCode: wait,
  onCode: async (_email, code) => {
    await wait()
    return code === '000000' ? { reason: 'wrong' } : undefined
  },
  onProvider: async () => {
    await wait()
    return true
  },
}

export function RehearsalRooms() {
  return <SignInPage {...server} providers={providers} />
}

/** The form is ready before the board, and never waits for it. */
export function BoardLoading() {
  return <SignInPage {...server} providers={providers} board="loading" />
}

export function WrongPassword() {
  return (
    <SignInPage
      {...server}
      board="error"
      defaultStep="password"
      defaultEmail="thursdayband@example.com"
      defaultProblem={{
        field: 'password',
        message: 'This password does not match. Try again, or ask for a code by email.',
      }}
    />
  )
}
