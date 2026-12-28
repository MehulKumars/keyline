import { GoogleLogoIcon } from '@phosphor-icons/react'
import { SignInPage } from '@/components/pages/sign-in-page'

const providers = [{ id: 'google', label: 'Continue with Google', icon: <GoogleLogoIcon weight="bold" /> }]

export function RehearsalRooms() {
  return <SignInPage providers={providers} />
}

/** The form is ready before the board, and never waits for it. */
export function BoardLoading() {
  return <SignInPage providers={providers} board="loading" />
}

export function WrongPassword() {
  return (
    <SignInPage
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
