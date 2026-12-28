import { GithubLogoIcon, GoogleLogoIcon } from '@phosphor-icons/react'
import { SignUp, type SignUpProblem } from '@/components/blocks/sign-up'

const wait = () => new Promise((done) => setTimeout(done, 700))
const link = 'text-brand-text underline decoration-brand-line underline-offset-4'

const terms = (
  <>
    By creating an account you accept the{' '}
    <a href="#terms" className={link}>
      terms
    </a>{' '}
    and the{' '}
    <a href="#privacy" className={link}>
      privacy notes
    </a>
    .
  </>
)

export function BirdingLog() {
  return (
    <SignUp
      title="Start your bird log"
      description="Free for up to 500 sightings. You can add your home patch and old lists later."
      providers={[
        { id: 'google', label: 'Google', icon: <GoogleLogoIcon weight="bold" /> },
        { id: 'github', label: 'GitHub', icon: <GithubLogoIcon weight="bold" /> },
      ]}
      onProvider={wait}
      onSubmit={async () => {
        await wait()
        return undefined
      }}
      terms={terms}
      footer={
        <>
          Already keeping a log?{' '}
          <a href="#sign-in" className={link}>
            Sign in
          </a>
        </>
      }
    />
  )
}

const taken: SignUpProblem = {
  field: 'email',
  message: (
    <>
      This address already has a log.{' '}
      <a href="#sign-in" className="underline underline-offset-2">
        Sign in instead
      </a>
      , or use another one.
    </>
  ),
}

/**
 * The address is taken. The message offers the way in instead of a dead end.
 * What onSubmit returns is shown at its field. defaultProblem is only here so that the picture shows it.
 */
export function AlreadyRegistered() {
  return (
    <SignUp
      title="Start your bird log"
      submitLabel="Start my log"
      onSubmit={async ({ email }) => {
        // Ask your server here. Return the problem, or nothing when the account exists.
        await wait()
        return email === 'noor@example.com' ? taken : undefined
      }}
      defaultProblem={taken}
      terms={terms}
    />
  )
}
