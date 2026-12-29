'use client'

import { type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/cn'

export interface NewsletterProps {
  title: string
  /** What arrives, how often, and who writes it. A link to the last one says the most. */
  children: ReactNode
  /** Sends the address. Throw an Error to show its message under the field. */
  onSubscribe: (email: string) => Promise<void>
  /** The words on the button. */
  submit?: string
  /** Large title and the main button. For pages where leaving an address is the point. */
  primary?: boolean
  /** Shown instead of the form. Say what happens next. */
  done?: (email: string) => ReactNode
  /** One line under the field: how to stop, what you do with the address. */
  promise?: ReactNode
  className?: string
}

export function Newsletter({
  title,
  children,
  onSubscribe,
  submit = 'Subscribe',
  primary,
  done = (email) => `Check ${email} and click the link we sent, so we know it is you.`,
  promise,
  className,
}: NewsletterProps) {
  const [state, setState] = useState<'open' | 'sending' | 'done'>('open')
  const [error, setError] = useState('')
  const [sent, setSent] = useState('')

  return (
    <section
      data-slot="newsletter"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-16 sm:px-6', className)}
    >
      <div className="grid gap-x-16 gap-y-8 border-y py-12 md:py-14 lg:grid-cols-2">
        <div>
          <h2 className={primary ? 'type-display text-5xl' : 'font-semibold text-2xl'}>{title}</h2>
          <div className={cn('max-w-[48ch] text-muted-foreground', primary ? 'mt-4 text-lg' : 'mt-2')}>
            {children}
          </div>
        </div>
        <div className="max-w-xl lg:pt-1">
          {state === 'done' ? (
            <p role="status" className="max-w-[42ch] text-lg">
              {done(sent)}
            </p>
          ) : (
            <Form
              className="gap-2.5"
              onFormSubmit={async ({ email }) => {
                setError('')
                setState('sending')
                try {
                  await onSubscribe(email)
                  setSent(email)
                  setState('done')
                } catch (e) {
                  setError(e instanceof Error && e.message ? e.message : 'That did not send. Try again.')
                  setState('open')
                }
              }}
            >
              <Field name="email">
                <FieldLabel>Email address</FieldLabel>
                <div className="flex gap-2 max-sm:flex-col">
                  <Input
                    type="email"
                    required
                    // Not Form's errors: those would block trying the same address again.
                    aria-invalid={error ? true : undefined}
                    autoComplete="email"
                    inputMode="email"
                    onValueChange={() => error && setError('')}
                    className="h-control-lg shrink-0 text-base sm:flex-1"
                  />
                  <Button
                    type="submit"
                    size="lg"
                    variant={primary ? 'primary' : 'secondary'}
                    loading={state === 'sending'}
                  >
                    {submit}
                  </Button>
                </div>
                <FieldError match="valueMissing">Write your email address first.</FieldError>
                <FieldError match="typeMismatch">
                  That is not a full email address. It needs an @ and a domain.
                </FieldError>
                {error && <FieldError match>{error}</FieldError>}
              </Field>
              {promise && <p className="text-muted-foreground text-sm">{promise}</p>}
            </Form>
          )}
        </div>
      </div>
    </section>
  )
}
