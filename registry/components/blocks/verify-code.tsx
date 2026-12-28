'use client'

import { useEffect, useRef, useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { OTPField } from '@/components/ui/otp-field'
import { cn } from '@/lib/cn'

export interface CodeProblem {
  /** `wrong` keeps the boxes so the person can try again. `expired` turns the main button into "Send a new code". */
  reason: 'wrong' | 'expired'
  /** Replaces the standard sentence. Say what to do next. */
  message?: string
}

export interface VerifyCodeProps {
  /** Where the code went: an address or a number. */
  sentTo: string
  /** Return a problem to show it. Return nothing when the code was right. */
  onVerify: (code: string) => Promise<CodeProblem | undefined>
  onResend: () => Promise<unknown>
  /** Shows a button to go back and correct the address. */
  onChangeAddress?: () => void
  title?: string
  length?: number
  /** Seconds before another code can be asked for. */
  resendAfter?: number
  /** Starts with a problem showing, for example after the page was reloaded. */
  defaultProblem?: CodeProblem
  className?: string
}

const UNREACHED = 'The server did not answer. Check the connection and try again.'
const SENTENCE = {
  wrong: 'That code is not right. Check that you are reading the newest message.',
  expired: 'This code has expired. Ask for a new one below.',
}

/** Counts down to zero, once a second. */
function useCountdown(from: number) {
  const [left, setLeft] = useState(from)
  useEffect(() => {
    if (left <= 0) return
    const timer = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])
  return [left, setLeft] as const
}

/** Sends itself when the last box is filled, so most people never touch the button. */
export function VerifyCode({
  sentTo,
  onVerify,
  onResend,
  onChangeAddress,
  title = 'Enter your code',
  length = 6,
  resendAfter = 30,
  defaultProblem,
  className,
}: VerifyCodeProps) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState<'verify' | 'resend' | null>(null)
  const [problem, setProblem] = useState<CodeProblem | undefined>(defaultProblem)
  const [news, setNews] = useState('')
  const [left, setLeft] = useCountdown(defaultProblem?.reason === 'expired' ? 0 : resendAfter)
  const box = useRef<HTMLDivElement>(null)
  const expired = problem?.reason === 'expired'
  const message = problem && (problem.message ?? SENTENCE[problem.reason])

  async function verify(value: string) {
    if (busy) return
    if (value.length < length) {
      setProblem({ reason: 'wrong', message: `Enter all ${length} digits.` })
      box.current?.querySelector('input')?.focus()
      return
    }
    setBusy('verify')
    setNews('')
    let answer: CodeProblem | undefined
    try {
      answer = await onVerify(value)
      setProblem(answer)
    } catch {
      // The code may still be right, so it stays in the boxes.
      setProblem({ reason: 'wrong', message: UNREACHED })
    } finally {
      setBusy(null)
    }
    if (answer) {
      setCode('')
      // The boxes are off while checking, so wait until they can take focus again.
      requestAnimationFrame(() => box.current?.querySelector('input')?.focus())
    }
  }

  async function resend() {
    setBusy('resend')
    try {
      await onResend()
    } catch {
      return setProblem({ reason: expired ? 'expired' : 'wrong', message: UNREACHED })
    } finally {
      setBusy(null)
    }
    setProblem(undefined)
    setCode('')
    setLeft(resendAfter)
    setNews(`A new code is on its way to ${sentTo}.`)
    requestAnimationFrame(() => box.current?.querySelector('input')?.focus())
  }

  return (
    <div data-slot="verify-code" className={cn('grid w-full max-w-sm gap-6', className)}>
      <div className="grid gap-1.5">
        <h1 className="font-semibold text-2xl">{title}</h1>
        <p className="text-muted-foreground text-sm">
          We sent {length} digits to <span className="break-all font-medium text-foreground">{sentTo}</span>.{' '}
          {onChangeAddress && (
            <Button variant="link" onClick={onChangeAddress}>
              Change it
            </Button>
          )}
        </p>
      </div>
      <Form
        onSubmit={(event) => {
          event.preventDefault()
          verify(code)
        }}
      >
        {/* After a lost connection the code may still be right, and an invalid Field could not be sent again. */}
        <Field invalid={problem?.reason === 'wrong' && problem.message !== UNREACHED}>
          <FieldLabel>Code</FieldLabel>
          <div ref={box}>
            <OTPField
              length={length}
              groupSize={length === 6 ? 3 : undefined}
              value={code}
              disabled={busy === 'verify' || expired}
              onValueChange={(value) => {
                setCode(value)
                if (value && problem) setProblem(undefined)
              }}
              onValueComplete={verify}
            />
          </div>
          {problem?.reason === 'wrong' && <FieldError match>{message}</FieldError>}
        </Field>
        {expired && (
          <Alert variant="warning" role="alert" className="p-3">
            {message}
          </Alert>
        )}
        {expired ? (
          <Button type="button" loading={busy === 'resend'} onClick={resend}>
            Send a new code
          </Button>
        ) : (
          <Button type="submit" loading={busy === 'verify'}>
            Continue
          </Button>
        )}
      </Form>
      {!expired && (
        <div className="grid gap-1 text-muted-foreground text-sm">
          <p>
            No message? Look in the spam folder, or{' '}
            {left > 0 ? (
              <>
                send it again in <span className="tabular-nums">{left}</span>{' '}
                {left === 1 ? 'second' : 'seconds'}.
              </>
            ) : (
              <Button variant="link" disabled={busy !== null} onClick={resend}>
                send it again
              </Button>
            )}
          </p>
          <p role="status" className="text-success-text empty:hidden">
            {news}
          </p>
        </div>
      )}
    </div>
  )
}
