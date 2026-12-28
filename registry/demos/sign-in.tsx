import { EnvelopeSimpleIcon, GithubLogoIcon, GoogleLogoIcon, KeyIcon } from '@phosphor-icons/react'
import { SignIn, type SignInProblem } from '@/components/blocks/sign-in'

const wait = () => new Promise((done) => setTimeout(done, 700))

const providers = [
  { id: 'google', label: 'Continue with Google', icon: <GoogleLogoIcon weight="bold" /> },
  { id: 'github', label: 'Continue with GitHub', icon: <GithubLogoIcon weight="bold" /> },
]

const calls = {
  onEmail: async (email: string): Promise<'password' | 'code' | SignInProblem> => {
    await wait()
    if (email.startsWith('new'))
      return {
        field: 'email',
        message: 'No account uses this address. Check the spelling, or create one below.',
      }
    return email.startsWith('code') ? 'code' : 'password'
  },
  onPassword: async (_: string, password: string): Promise<SignInProblem | undefined> => {
    await wait()
    if (password.length < 8)
      return { field: 'password', message: 'This password does not match. Try again, or ask for a code.' }
  },
  onSendCode: wait,
  onProvider: wait,
}

/** Try an address that starts with "new" or "code" to see the other two paths. */
export function EmailFirst() {
  return (
    <SignIn
      {...calls}
      title="Sign in to Tidewise"
      description="Your harbours and alarms, on every boat and phone."
      providers={providers}
      lastUsed="github"
      footer={
        <>
          New here?{' '}
          <a href="#create" className="text-brand-text underline decoration-brand-line underline-offset-4">
            Create an account
          </a>
        </>
      }
    />
  )
}

export function PasswordStep() {
  return (
    <SignIn
      {...calls}
      title="Sign in to Tidewise"
      defaultStep="password"
      defaultEmail="harbourmaster@example.com"
      forgotHref="#reset"
      defaultProblem={{
        field: 'password',
        message: 'This password does not match. Try again, or ask for a code.',
      }}
    />
  )
}

/** A problem that is about the account and not about one field. */
export function TooManyTries() {
  return (
    <SignIn
      {...calls}
      title="Sign in to Tidewise"
      defaultEmail="harbourmaster@example.com"
      providers={[
        { id: 'passkey', label: 'Use a passkey', icon: <KeyIcon weight="bold" /> },
        { id: 'link', label: 'Email me a sign-in link', icon: <EnvelopeSimpleIcon weight="bold" /> },
      ]}
      defaultProblem={{
        message: 'Too many tries. Wait 10 minutes, or use one of the two ways below, which work right now.',
      }}
    />
  )
}
