'use client'

import { CheckCircleIcon, DownloadSimpleIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { CopyButton } from '@/components/ui/copy-button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { OTPField } from '@/components/ui/otp-field'
import { cn } from '@/lib/cn'
import { downloadText } from '@/lib/csv'

export interface TwoFactorSecret {
  /** The QR code of the `otpauth://` address. Draw it on your server, never with an outside service. */
  qr: ReactNode
  /** The same secret as letters, for people who cannot scan. */
  key: string
}

export type TwoFactorStep = 'off' | 'scan' | 'codes' | 'on' | 'stop'

export interface TwoFactorSetupProps {
  /** Named in the file with the recovery codes. */
  product: string
  account: string
  /** Asks the server for a new secret. */
  onStart: () => Promise<TwoFactorSecret>
  /** Checks the first code. Return the recovery codes, or nothing when the code is wrong. */
  onConfirm: (code: string) => Promise<string[] | undefined>
  /** Turns it off after a last code. Return false when the code is wrong. */
  onStop: (code: string) => Promise<boolean>
  /** Makes new recovery codes and ends the old ones. */
  onNewCodes: () => Promise<string[]>
  /** Whether it is on already, and how many recovery codes are left. */
  active?: { codesLeft: number }
  /** For showing one moment of the flow. */
  defaultStep?: TwoFactorStep
  defaultSecret?: TwoFactorSecret
  defaultCodes?: string[]
  className?: string
}

/** "JBSWY3DPEHPK3PXP" becomes "JBSW Y3DP EHPK 3PXP", which can be read out and typed. */
export const groupKey = (key: string) => key.replace(/\s/g, '').replace(/(.{4})(?=.)/g, '$1 ')

/** The text of the file people keep. It says what it is, because it will be found years later. */
export function recoveryText(product: string, account: string, codes: readonly string[]) {
  return [
    `Recovery codes for ${product}`,
    `Account: ${account}`,
    '',
    ...codes,
    '',
    'Each code works once, in place of the code from your phone.',
  ].join('\n')
}

/** A second step at sign-in: scan, prove it works, keep the recovery codes. Also the way to turn it off. */
export function TwoFactorSetup({
  product,
  account,
  onStart,
  onConfirm,
  onStop,
  onNewCodes,
  active,
  defaultStep,
  defaultSecret,
  defaultCodes = [],
  className,
}: TwoFactorSetupProps) {
  const [step, setStep] = useState<TwoFactorStep>(defaultStep ?? (active ? 'on' : 'off'))
  const [secret, setSecret] = useState(defaultSecret)
  const [codes, setCodes] = useState(defaultCodes)
  const [left, setLeft] = useState(active?.codesLeft ?? defaultCodes.length)
  const [code, setCode] = useState('')
  const [kept, setKept] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  /** Runs one request with the spinner on, and a sentence when the line drops. */
  async function run(job: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setProblem('')
    try {
      await job()
    } catch {
      setProblem('That did not reach us. Check your connection and try again.')
    }
    setBusy(false)
  }

  function go(next: TwoFactorStep) {
    setStep(next)
    setCode('')
    setProblem('')
  }

  function showCodes(fresh: string[]) {
    setCodes(fresh)
    setLeft(fresh.length)
    setKept(false)
    go('codes')
  }

  const start = () =>
    run(async () => {
      setSecret(await onStart())
      go('scan')
    })

  const confirm = (typed: string) =>
    run(async () => {
      const fresh = await onConfirm(typed)
      if (fresh) return showCodes(fresh)
      setCode('')
      setProblem('That code is not right. Wait for the next one in the app, then type it.')
    })

  const stop = (typed: string) =>
    run(async () => {
      if (await onStop(typed)) return go('off')
      setCode('')
      setProblem('That code is not right, so two-step sign-in is still on.')
    })

  const codeField = (label: string, send: (typed: string) => void) => (
    <Field invalid={Boolean(problem)}>
      <FieldLabel>{label}</FieldLabel>
      <OTPField
        groupSize={3}
        className="max-w-80"
        value={code}
        disabled={busy}
        onValueChange={(next) => {
          setCode(next)
          if (next) setProblem('')
        }}
        onValueComplete={send}
      />
      {problem ? (
        <FieldError match>{problem}</FieldError>
      ) : (
        <FieldDescription>Six digits. They change every 30 seconds.</FieldDescription>
      )}
    </Field>
  )

  return (
    <section
      data-slot="two-factor-setup"
      data-step={step}
      aria-label="Two-step sign-in"
      className={cn('@container w-full max-w-2xl', className)}
    >
      {step === 'off' && (
        <div className="grid justify-items-start gap-4">
          <div className="grid gap-1">
            <h2 className="font-semibold text-lg">Two-step sign-in is off</h2>
            <p className="max-w-[60ch] text-muted-foreground text-sm">
              Turn it on and signing in also asks for a code from your phone, so your password alone is not
              enough to get in. You need an authenticator app and about two minutes.
            </p>
          </div>
          {problem && (
            <Alert variant="destructive" role="alert">
              {problem}
            </Alert>
          )}
          <Button loading={busy} onClick={start}>
            Set up two-step sign-in
          </Button>
        </div>
      )}

      {step === 'scan' && secret && (
        <div className="grid gap-6">
          <h2 className="font-semibold text-lg">Connect your authenticator app</h2>
          <div className="grid items-start gap-x-8 gap-y-6 @lg:grid-cols-[11rem_minmax(0,1fr)]">
            {/* A QR code has to stay dark on light, or many phones cannot read it. */}
            <div className="w-44 rounded-lg border bg-background p-3 text-foreground dark:bg-foreground dark:text-background [&>svg]:block [&>svg]:size-full">
              {secret.qr}
            </div>
            <div className="grid min-w-0 gap-5">
              <div className="grid gap-1.5 text-sm">
                <p>
                  Scan the square with the app. Reading this on the same phone? Copy the key into the app
                  instead.
                </p>
                <div className="flex items-center gap-1">
                  <code className="min-w-0 select-all font-mono text-sm">{groupKey(secret.key)}</code>
                  <CopyButton value={secret.key} label="Copy the key" />
                </div>
              </div>
              {codeField('Then type the code the app shows', confirm)}
            </div>
          </div>
          <div className="flex flex-col-reverse gap-2 @lg:flex-row">
            <Button variant="secondary" disabled={busy} onClick={() => go('off')}>
              Cancel
            </Button>
            <Button loading={busy} disabled={code.length < 6} onClick={() => confirm(code)}>
              Turn on
            </Button>
          </div>
        </div>
      )}

      {step === 'codes' && (
        <div className="grid gap-5">
          <div className="grid gap-1">
            <h2 className="font-semibold text-lg">Keep these recovery codes</h2>
            <p className="max-w-[60ch] text-muted-foreground text-sm">
              If your phone is lost, one of these lets you in. Each works once. Keep them somewhere that is
              not your phone. You will not see them again.
            </p>
          </div>
          <ol className="grid grid-cols-2 gap-x-8 gap-y-2 rounded-lg bg-sunken p-4 font-mono text-sm @lg:max-w-md">
            {codes.map((line) => (
              <li key={line} className="select-all whitespace-nowrap">
                {line}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() =>
                downloadText(
                  `${product.toLowerCase().replaceAll(' ', '-')}-recovery-codes.txt`,
                  recoveryText(product, account, codes),
                )
              }
            >
              <DownloadSimpleIcon /> Download as a file
            </Button>
            <CopyButton size="icon" variant="outline" value={codes.join('\n')} label="Copy all codes" />
          </div>
          {/* biome-ignore lint/a11y/noLabelWithoutControl: the checkbox inside is the control */}
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <Checkbox checked={kept} onCheckedChange={(on) => setKept(on)} />I have stored the codes
          </label>
          <Button className="justify-self-start" disabled={!kept} onClick={() => go('on')}>
            Done
          </Button>
        </div>
      )}

      {step === 'on' && (
        <div className="grid gap-5">
          <div className="flex items-start gap-3">
            <CheckCircleIcon aria-hidden weight="fill" className="mt-1 size-5 shrink-0 text-success-text" />
            <div className="grid min-w-0 gap-1">
              <h2 className="font-semibold text-lg">Two-step sign-in is on</h2>
              <p className="wrap-break-word max-w-[60ch] text-muted-foreground text-sm">
                Signing in to {account} asks for a code from your phone.
              </p>
            </div>
          </div>
          {problem && (
            <Alert variant="destructive" role="alert">
              {problem}
            </Alert>
          )}
          {left <= 2 && (
            <Alert variant="warning">
              <AlertTitle>
                {left
                  ? `Only ${left} recovery ${left === 1 ? 'code is' : 'codes are'} left`
                  : 'No recovery codes are left'}
              </AlertTitle>
              <AlertDescription>Make new ones now, while you still have your phone.</AlertDescription>
            </Alert>
          )}
          <ul className="divide-y divide-border border-y text-sm">
            <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
              <span className="grid">
                <span className="font-medium">Recovery codes</span>
                <span className="text-muted-foreground">{left} left. New ones end the old ones.</span>
              </span>
              <Button
                variant="outline"
                size="sm"
                loading={busy}
                onClick={() => run(async () => showCodes(await onNewCodes()))}
              >
                Make new codes
              </Button>
            </li>
            <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
              <span className="grid">
                <span className="font-medium">Go back to the password alone</span>
                <span className="text-muted-foreground">Asks for one last code.</span>
              </span>
              <Button variant="outline" size="sm" disabled={busy} onClick={() => go('stop')}>
                Turn off
              </Button>
            </li>
          </ul>
        </div>
      )}

      {step === 'stop' && (
        <div className="grid gap-5">
          <div className="grid gap-1">
            <h2 className="font-semibold text-lg">Turn off two-step sign-in?</h2>
            <p className="max-w-[60ch] text-muted-foreground text-sm">
              After this, anyone with your password can get in. Your recovery codes stop working too.
            </p>
          </div>
          {codeField('Code from your app', stop)}
          <div className="flex flex-col-reverse gap-2 @lg:flex-row">
            <Button variant="secondary" disabled={busy} onClick={() => go('on')}>
              Keep it on
            </Button>
            <Button
              variant="destructive"
              loading={busy}
              disabled={code.length < 6}
              onClick={() => stop(code)}
            >
              Turn off
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
