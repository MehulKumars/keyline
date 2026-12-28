'use client'

import { type ReactNode, useState } from 'react'
import type { SignInProvider } from '@/components/blocks/sign-in'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordField } from '@/components/ui/password-field'
import { cn } from '@/lib/cn'
import { unwired } from '@/lib/unwired'

export interface SignUpProblem {
  /** What happened and what to do. May hold a link, such as the way to sign in instead. */
  message: ReactNode
  field?: 'email' | 'password'
}

export interface SignUpProps {
  /** Return a problem to show it. Return nothing when the account exists. */
  onSubmit: (
    /** Fields from `children` come along under their `name`. */
    values: { email: string; password: string } & Record<string, unknown>,
  ) => Promise<SignUpProblem | undefined>
  providers?: SignInProvider[]
  onProvider?: (id: string) => unknown
  title?: string
  /** What the person gets, in one sentence. */
  description?: ReactNode
  /** Extra fields that are needed from the first minute. Everything else can wait. */
  children?: ReactNode
  submitLabel?: string
  /** What they agree to, with links. Shown right under the button. */
  terms?: ReactNode
  /** Usually the way to sign in. */
  footer?: ReactNode
  minLength?: number
  defaultProblem?: SignUpProblem
  className?: string
}

/** An address and a password, nothing else. The rule for the password is visible before it is broken. */
export function SignUp({
  onSubmit,
  providers = [],
  onProvider,
  title = 'Create an account',
  description,
  children,
  submitLabel = 'Create account',
  terms,
  footer,
  minLength = 12,
  defaultProblem,
  className,
}: SignUpProps) {
  const [busy, setBusy] = useState<string | null>(null)
  const [problem, setProblem] = useState(defaultProblem)
  const under = (field: 'email' | 'password') => problem?.field === field && problem.message

  return (
    <div data-slot="sign-up" className={cn('grid w-full max-w-sm gap-6', className)}>
      <div className="grid gap-1.5">
        <h1 className="font-semibold text-2xl">{title}</h1>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </div>
      {providers.length > 0 && (
        <div className="grid gap-5">
          <div className={cn('grid gap-2', providers.length > 1 && 'grid-cols-2')}>
            {providers.map(({ id, label, icon }) => (
              <Button
                key={id}
                variant="outline"
                loading={busy === id}
                onClick={async () => {
                  if (!onProvider) return setProblem({ message: unwired('SignUp', 'onProvider') })
                  setBusy(id)
                  try {
                    await onProvider(id)
                  } catch {
                    setProblem({ message: 'The server did not answer. Check the connection and try again.' })
                  }
                  setBusy(null)
                }}
              >
                {icon}
                <span className="truncate">{label}</span>
              </Button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-muted-foreground text-xs before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
            or with an email
          </div>
        </div>
      )}
      <Form
        onFormSubmit={async (values) => {
          setBusy('form')
          try {
            setProblem(
              await onSubmit({
                ...values,
                email: String(values.email ?? '').trim(),
                password: String(values.password ?? ''),
              }),
            )
          } catch {
            setProblem({ message: 'The server did not answer. Check the connection and try again.' })
          } finally {
            setBusy(null)
          }
        }}
      >
        {problem && !problem.field && (
          <Alert variant="destructive" role="alert" className="p-3">
            <div>{problem.message}</div>
          </Alert>
        )}
        <Field name="email">
          <FieldLabel>Email</FieldLabel>
          <Input
            required
            type="email"
            autoComplete="email"
            aria-invalid={under('email') ? true : undefined}
            onValueChange={() => setProblem(undefined)}
          />
          {under('email') ? (
            <FieldError match>{under('email')}</FieldError>
          ) : (
            <>
              <FieldError match="valueMissing">Enter an email. We send one message to confirm it.</FieldError>
              <FieldError match="typeMismatch">
                This address looks incomplete. It needs an @ and an ending, like name@example.com.
              </FieldError>
            </>
          )}
        </Field>
        {children}
        <Field name="password">
          <FieldLabel>Password</FieldLabel>
          <PasswordField
            aria-invalid={under('password') ? true : undefined}
            required
            strength
            minLength={minLength}
            autoComplete="new-password"
            onChange={() => setProblem(undefined)}
          />
          {under('password') ? (
            <FieldError match>{under('password')}</FieldError>
          ) : (
            <>
              <FieldError match="valueMissing">Choose a password.</FieldError>
              <FieldError match="tooShort">
                Use at least {minLength} characters. Three or four words work well.
              </FieldError>
            </>
          )}
        </Field>
        <Button type="submit" loading={busy === 'form'}>
          {submitLabel}
        </Button>
        {terms && <p className="text-muted-foreground text-xs">{terms}</p>}
      </Form>
      {footer && <p className="text-muted-foreground text-sm">{footer}</p>}
    </div>
  )
}
