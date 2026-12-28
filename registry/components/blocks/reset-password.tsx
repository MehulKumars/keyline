'use client'

import { CheckCircleIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PasswordField } from '@/components/ui/password-field'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

function Heading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <h1 className="font-semibold text-2xl">{title}</h1>
      <p className="text-muted-foreground text-sm">{children}</p>
    </div>
  )
}

export interface ResetPasswordProps {
  /** Always resolve, also for unknown addresses, so the form does not tell strangers who has an account. */
  onSend: (email: string) => Promise<unknown>
  defaultEmail?: string
  /** How long the link works, in words. */
  validFor?: string
  signInHref?: string
  /** Shows the message that follows after sending. */
  defaultSent?: boolean
  className?: string
}

/** First half: asks for the address, then says exactly what to expect. */
export function ResetPassword({
  onSend,
  defaultEmail = '',
  validFor = '30 minutes',
  signInHref,
  defaultSent = false,
  className,
}: ResetPasswordProps) {
  const [email, setEmail] = useState(defaultEmail)
  const [sent, setSent] = useState(defaultSent)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [again, setAgain] = useState(false)
  const back = signInHref && (
    <p className="text-sm">
      <Button variant="link" render={<AppLink href={signInHref} />} nativeButton={false}>
        Back to sign in
      </Button>
    </p>
  )

  async function send() {
    setBusy(true)
    setFailed(false)
    setAgain(false)
    try {
      await onSend(email.trim())
      setAgain(sent)
      setSent(true)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }
  const problem = failed && (
    <p role="alert" className="text-destructive-text text-sm">
      Nothing was sent, because the server did not answer. Check the connection and try again.
    </p>
  )

  if (sent)
    return (
      <div data-slot="reset-password" className={cn('grid w-full max-w-sm gap-6', className)}>
        <div role="status">
          <Heading title="Check your email">
            If <span className="break-all font-medium text-foreground">{email}</span> has an account, a link
            to choose a new password is on its way. It works once, for {validFor}.
          </Heading>
        </div>
        {problem}
        <p role="status" className="text-sm text-success-text empty:hidden">
          {again && 'Sent again. Use the newest email.'}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button variant="outline" loading={busy} onClick={send}>
            Send it again
          </Button>
          <Button
            variant="link"
            onClick={() => {
              setAgain(false)
              setFailed(false)
              setSent(false)
            }}
          >
            Use another address
          </Button>
        </div>
      </div>
    )

  return (
    <div data-slot="reset-password" className={cn('grid w-full max-w-sm gap-6', className)}>
      <Heading title="Reset your password">
        We will email you a link to choose a new one. Your old password keeps working until then.
      </Heading>
      <Form onFormSubmit={send}>
        <Field name="email">
          <FieldLabel>Email</FieldLabel>
          <Input required type="email" autoComplete="username" value={email} onValueChange={setEmail} />
          <FieldError match="valueMissing">Enter the email you sign in with.</FieldError>
          <FieldError match="typeMismatch">
            This address looks incomplete. Check the part after the @.
          </FieldError>
        </Field>
        {problem}
        <Button type="submit" loading={busy}>
          Email me a link
        </Button>
      </Form>
      {back}
    </div>
  )
}

export interface NewPasswordProps {
  /** Return a sentence to show it as a problem. Return nothing when it is saved. */
  onSave: (password: string, signOutOthers: boolean) => Promise<string | undefined>
  /** The account it is for. Shown, and handed to password managers. */
  email: string
  /** The link was used or is too old. */
  expired?: boolean
  onRequestLink?: () => void
  onDone?: () => void
  minLength?: number
  className?: string
}

/** Second half: what the link in the email opens. */
export function NewPassword({
  onSave,
  email,
  expired,
  onRequestLink,
  onDone,
  minLength = 12,
  className,
}: NewPasswordProps) {
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [problem, setProblem] = useState<string>()
  const [others, setOthers] = useState(true)
  const frame = cn('grid w-full max-w-sm gap-6', className)

  if (expired)
    return (
      <div data-slot="new-password" className={frame}>
        <h1 className="font-semibold text-2xl">Choose a new password</h1>
        <Alert variant="warning">
          <AlertTitle>This link no longer works</AlertTitle>
          <AlertDescription>
            Each link works once and for a short time. If you asked for more than one, use the newest email.
          </AlertDescription>
          {onRequestLink && (
            <AlertActions>
              <Button size="sm" variant="outline" onClick={onRequestLink}>
                Email me a new link
              </Button>
            </AlertActions>
          )}
        </Alert>
      </div>
    )

  if (saved)
    return (
      <div data-slot="new-password" className={frame}>
        <div role="status" className="grid gap-1.5">
          <CheckCircleIcon aria-hidden weight="fill" className="mb-2 size-7 text-success-text" />
          <h1 className="font-semibold text-2xl">Password changed</h1>
          <p className="text-muted-foreground text-sm">
            {others
              ? 'You are signed in here and signed out everywhere else.'
              : 'You are signed in here. Your other devices stay signed in too.'}
          </p>
        </div>
        {onDone && (
          <Button className="justify-self-start" onClick={onDone}>
            Go to your account
          </Button>
        )}
      </div>
    )

  return (
    <div data-slot="new-password" className={frame}>
      <Heading title="Choose a new password">
        For <span className="break-all font-medium text-foreground">{email}</span>
      </Heading>
      <Form
        onFormSubmit={async (values) => {
          setBusy(true)
          try {
            const answer = await onSave(String(values.password ?? ''), others)
            setProblem(answer)
            if (!answer) setSaved(true)
          } catch {
            setProblem('The server did not answer. Check the connection and try again.')
          } finally {
            setBusy(false)
          }
        }}
      >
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
          <FieldLabel>New password</FieldLabel>
          <PasswordField
            // Not `invalid` on the Field: Form would then refuse to send the same password again.
            aria-invalid={problem ? true : undefined}
            required
            strength
            minLength={minLength}
            autoComplete="new-password"
            onChange={() => setProblem(undefined)}
          />
          {problem ? (
            <FieldError match>{problem}</FieldError>
          ) : (
            <>
              <FieldError match="valueMissing">Choose a password.</FieldError>
              <FieldError match="tooShort">Use at least {minLength} characters.</FieldError>
            </>
          )}
        </Field>
        <Label className="font-normal">
          <Checkbox checked={others} onCheckedChange={setOthers} /> Sign out my other devices
        </Label>
        <Button type="submit" loading={busy}>
          Save new password
        </Button>
      </Form>
    </div>
  )
}
