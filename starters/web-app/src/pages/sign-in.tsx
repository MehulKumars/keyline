import { SignIn } from '@/components/blocks/sign-in'
import { Logo } from '@/components/ui/logo'
import { Mark } from '../app/mark'
import { signIn, site } from '../content'
import { enter } from '../server'

export function SignInPage({ onEnter }: { onEnter: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center gap-14 bg-background px-4 pt-10 pb-20 sm:pt-20">
      <title>{`Sign in | ${site.name}`}</title>
      <Logo name={site.name} mark={<Mark />} />
      <SignIn
        className="w-full max-w-sm"
        title={signIn.title}
        description={signIn.description}
        onEmail={async () => 'password'}
        onPassword={async (email, password) => {
          const message = await enter(email, password)
          if (message) return { message, field: 'password' }
          onEnter()
          return undefined
        }}
      />
    </main>
  )
}
