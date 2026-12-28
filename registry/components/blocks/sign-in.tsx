'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { type CodeProblem, VerifyCode } from '@/components/blocks/verify-code'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordField } from '@/components/ui/password-field'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'
import { unwired } from '@/lib/unwired'

export interface SignInProvider {
  id: string
  /** The whole label, such as "Continue with GitHub". */
  label: string
  icon?: ReactNode
}

/** What went wrong and what to do about it, in one or two sentences. */
export interface SignInProblem {
  message: ReactNode
  /** Puts the message under this field. Leave it out for problems that belong to no field. */
  field?: 'email' | 'password'
}

export interface SignInProps {
  /** Looks up how this address signs in. Send the code yourself before answering `code`. */
  onEmail: (email: string) => Promise<'password' | 'code' | SignInProblem>
  /** Return a problem to show it. Return nothing when the person is in. */
  onPassword: (email: string, password: string) => Promise<SignInProblem | undefined>
  onCode?: (email: string, code: string) => Promise<CodeProblem | undefined>
  /** Sends a code. Turns on "Email me a code instead" beside the password. */
  onSendCode?: (email: string) => Promise<unknown>
  providers?: SignInProvider[]
  /** Return a promise to keep the spinner until it is settled. */
  onProvider?: (id: string) => unknown
  /** Id of the provider this browser used last time. It gets a quiet note. */
  lastUsed?: string
  forgotHref?: string
  title?: string
  description?: ReactNode
  /** One line under the form, usually the way to create an account. */
  footer?: ReactNode
  defaultEmail?: string
  defaultStep?: 'email' | 'password' | 'code'
  defaultProblem?: SignInProblem
  className?: string
}

const arrive = 'transition-opacity duration-base ease-out starting:opacity-0'

/** Asks for the address first, then only for what that account needs. */
export function SignIn({
  onEmail,
  onPassword,
  onCode,
  onSendCode,
  providers = [],
  onProvider,
  lastUsed,
  forgotHref,
  title = 'Sign in',
  description,
  footer,
  defaultEmail = '',
  defaultStep = 'email',
  defaultProblem,
  className,
}: SignInProps) {
  const [email, setEmail] = useState(defaultEmail)
  const [step, setStep] = useState(defaultStep)
  const [busy, setBusy] = useState<string | null>(null)
  const [problem, setProblem] = useState(defaultProblem)
  const root = useRef<HTMLDivElement>(null)
  const moved = useRef(false)

  // Moves focus along with the person, but never steals it when the page opens.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the step changes
  useEffect(() => {
    if (moved.current) root.current?.querySelector<HTMLInputElement>('input:not([aria-hidden])')?.focus()
  }, [step])

  const go = (next: typeof step) => {
    moved.current = true
    setProblem(undefined)
    setStep(next)
  }

  async function run<T>(name: string, work: () => Promise<T>): Promise<T | SignInProblem> {
    setBusy(name)
    setProblem(undefined)
    try {
      return await work()
    } catch {
      return { message: 'The server did not answer. Check the connection and try again.' }
    } finally {
      setBusy(null)
    }
  }

  const under = (field: 'email' | 'password') => problem?.field === field && problem.message
  const general = problem && !problem.field && (
    <Alert variant="destructive" role="alert" className="p-3">
      <div>{problem.message}</div>
    </Alert>
  )

  if (step === 'code')
    return (
      <div ref={root} className={cn('w-full max-w-sm', arrive, className)}>
        <VerifyCode
          sentTo={email}
          onVerify={async (code) =>
            onCode ? onCode(email, code) : { reason: 'wrong', message: unwired('SignIn', 'onCode') }
          }
          onResend={async () => onSendCode?.(email)}
          onChangeAddress={() => go('email')}
        />
      </div>
    )

  return (
    <div ref={root} data-slot="sign-in" className={cn('grid w-full max-w-sm gap-6', className)}>
      <div className="grid gap-1.5">
        <h1 className="font-semibold text-2xl">{title}</h1>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </div>

      {step === 'email' ? (
        <div key="email" className={cn('grid gap-5', arrive)}>
          <Form
            onFormSubmit={async () => {
              const next = await run('email', () => onEmail(email.trim()))
              if (typeof next === 'string') go(next)
              else setProblem(next)
            }}
          >
            {general}
            <Field name="email">
              <FieldLabel>Email</FieldLabel>
              <Input
                aria-invalid={under('email') ? true : undefined}
                required
                type="email"
                autoComplete="username webauthn"
                value={email}
                onValueChange={(value) => {
                  setEmail(value)
                  setProblem(undefined)
                }}
              />
              {under('email') ? (
                <FieldError match>{under('email')}</FieldError>
              ) : (
                <>
                  <FieldError match="valueMissing">Enter the email you signed up with.</FieldError>
                  <FieldError match="typeMismatch">
                    This address looks incomplete. It needs an @ and an ending, like name@example.com.
                  </FieldError>
                </>
              )}
            </Field>
            <Button type="submit" loading={busy === 'email'}>
              Continue
            </Button>
          </Form>
          {providers.length > 0 && (
            <>
              <div className="flex items-center gap-3 text-muted-foreground text-xs before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
                or
              </div>
              <div className="grid gap-2">
                {providers.map(({ id, label, icon }) => (
                  <Button
                    key={id}
                    variant="outline"
                    className="justify-start"
                    loading={busy === id}
                    onClick={async () => {
                      if (!onProvider) return setProblem({ message: unwired('SignIn', 'onProvider') })
                      setProblem(
                        await run(id, async () => {
                          await onProvider(id)
                          return undefined
                        }),
                      )
                    }}
                  >
                    {icon}
                    {label}
                    {lastUsed === id && (
                      <span className="ml-auto font-normal text-muted-foreground text-xs">
                        Used last time
                      </span>
                    )}
                  </Button>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <Form
          key="password"
          className={arrive}
          onFormSubmit={async (values) => {
            const answer = await run('password', () => onPassword(email, String(values.password ?? '')))
            setProblem(answer)
            if (answer?.field === 'password')
              root.current?.querySelector<HTMLInputElement>('input[name=password]')?.select()
          }}
        >
          <div className="flex min-w-0 items-center justify-between gap-3 border-b pb-3 text-sm">
            <span className="truncate" title={email}>
              {email}
            </span>
            <Button variant="link" onClick={() => go('email')}>
              Change
            </Button>
          </div>
          {general}
          {/* Lets password managers tie the password to the address. design-ok: never seen */}
          <input
            type="email"
            name="username"
            autoComplete="username"
            value={email}
            readOnly
            tabIndex={-1}
            aria-hidden="true"
            className="sr-only"
          />
          <Field name="password">
            <FieldLabel
              hint={
                forgotHref && (
                  <AppLink
                    href={forgotHref}
                    className="rounded-xs text-brand-text underline decoration-brand-line underline-offset-4 hover:decoration-current"
                  >
                    Forgot it?
                  </AppLink>
                )
              }
            >
              Password
            </FieldLabel>
            <PasswordField
              required
              aria-invalid={under('password') ? true : undefined}
              onChange={() => setProblem(undefined)}
            />
            {under('password') ? (
              <FieldError match>{under('password')}</FieldError>
            ) : (
              <FieldError match="valueMissing">Enter your password.</FieldError>
            )}
          </Field>
          <Button type="submit" loading={busy === 'password'}>
            Sign in
          </Button>
          {onSendCode && (
            <Button
              variant="ghost"
              loading={busy === 'code'}
              onClick={async () => {
                const failed = await run('code', async () => {
                  await onSendCode(email)
                })
                if (failed) setProblem(failed)
                else go('code')
              }}
            >
              Email me a code instead
            </Button>
          )}
        </Form>
      )}

      {footer && <p className="text-muted-foreground text-sm">{footer}</p>}
    </div>
  )
}
