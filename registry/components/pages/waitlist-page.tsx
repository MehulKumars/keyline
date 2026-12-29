'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/cn'
import { unwired } from '@/lib/unwired'

/** Replace with your own. Only promise dates you can keep: this is the first promise people see you make. */
const content = {
  name: 'Kiln Queue',
  title: 'Know which shelf is yours before you carry the pots over',
  intro: 'Kiln Queue books space in shared pottery kilns. It opens to studios in groups, from February.',
  button: 'Hold my place',
  next: [
    { when: 'Today', what: 'One email, so we know the address is right. Click the link in it.' },
    { when: 'Mid January', what: 'We ask how many kilns you have, to put studios in a sensible order.' },
    {
      when: 'February to April',
      what: 'Your studio opens. You get a date a week before, and nothing in between.',
    },
  ],
  promise: 'We use the address for these three things only, and delete it in May if you did not join.',
}

/** Three kiln shelves of pots drawn as outlines. When someone joins, the empty place is taken. */
function Kiln({ taken }: { taken: boolean }) {
  const line = 'fill-none stroke-current'
  return (
    <svg viewBox="0 0 400 460" className="w-full" aria-hidden="true">
      <path
        d="M22 446V70Q22 18 74 18H326Q378 18 378 70V446Z"
        className="fill-background stroke-foreground"
        strokeWidth="8"
      />
      <path
        d="M58 446V84Q58 54 88 54H312Q342 54 342 84V446Z"
        className="fill-brand-soft stroke-foreground"
        strokeWidth="4"
      />
      <path d="M58 182H342M58 312H342M58 440H342" className="stroke-foreground" strokeWidth="8" />
      <g className="text-foreground" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M84 178Q72 140 88 118H124Q140 140 128 178Z" className={line} />
        <path d="M88 118V104H124V118" className={line} />
        <path d="M160 178Q152 138 150 138H226Q224 164 206 178Z" className={line} />
        <path d="M252 178V96H312V178Z" className={line} />
        <path d="M252 112H312" className={line} />
        <path d="M80 308Q74 268 72 260H140Q138 290 122 308Z" className={line} />
        <path d="M262 308Q240 276 266 246V222H298V246Q324 276 302 308Z" className={line} />
        <path d="M82 436V372H138V436Z" className={line} />
        <path d="M138 384Q160 386 158 404 156 420 138 420" className={line} />
        <path d="M184 436Q176 398 174 392H240Q238 420 224 436Z" className={line} />
        <path d="M264 436Q252 388 270 352H306Q324 388 312 436Z" className={line} />
      </g>
      {/* The free place in the middle, waiting. */}
      <path
        d="M170 308Q156 270 166 236H224Q234 270 220 308Z"
        className={cn('stroke-foreground', taken ? 'fill-none opacity-0' : 'fill-background')}
        strokeWidth="3"
        strokeDasharray="7 8"
      />
      <path
        d="M170 308Q156 270 166 236H224Q234 270 220 308Z"
        className={cn(
          'fill-brand stroke-foreground transition-[opacity,translate] duration-drawer ease-drawer',
          taken ? 'opacity-100' : 'opacity-0 motion-safe:-translate-y-6',
        )}
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export interface WaitlistPageProps {
  /** Save the address. Throw to show that it did not arrive. Without it the page says that nothing was saved. */
  onJoin?: (email: string) => Promise<void>
}

export function WaitlistPage({ onJoin }: WaitlistPageProps) {
  const [joined, setJoined] = useState('')
  const [typed, setTyped] = useState('')
  const [gap, setGap] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'failed'>('idle')
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <main className="mx-auto grid min-h-dvh w-full max-w-[var(--page-width,72rem)] gap-x-20 gap-y-12 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-12">
          <p className="font-semibold text-lg">{content.name}</p>
          <div className="my-auto">
            <h1 className="type-display max-w-[20ch] text-balance text-4xl sm:text-6xl">{content.title}</h1>
            <p className="mt-5 max-w-[46ch] text-lg text-muted-foreground">{content.intro}</p>

            <div className="mt-8 min-h-24">
              <div role="status">
                {joined && (
                  <>
                    <p className="font-semibold text-xl">Your place is held</p>
                    <p className="mt-1 max-w-[46ch]">
                      Look for our email at {joined} and click the link in it. Wrong address?{' '}
                      <Button variant="link" className="text-base" onClick={() => setJoined('')}>
                        Change it
                      </Button>
                    </p>
                  </>
                )}
              </div>
              {!joined && (
                <Form
                  onFormSubmit={async ({ email }) => {
                    if (!onJoin) return setGap(unwired('WaitlistPage', 'onJoin'))
                    setState('sending')
                    try {
                      await onJoin(String(email))
                      setTyped(String(email))
                      setJoined(String(email))
                      setState('idle')
                    } catch {
                      setState('failed')
                    }
                  }}
                >
                  <Field name="email" className="max-w-md">
                    <FieldLabel>Email of someone at the studio</FieldLabel>
                    <div className="flex gap-2 max-sm:flex-col">
                      <Input
                        required
                        defaultValue={typed}
                        type="email"
                        autoComplete="email"
                        className="h-control-lg flex-1 text-base max-sm:flex-none"
                      />
                      <Button type="submit" size="lg" loading={state === 'sending'}>
                        {content.button}
                      </Button>
                    </div>
                    <FieldError match="valueMissing">Enter an address to hold the place for.</FieldError>
                    <FieldError match="typeMismatch">
                      This needs an @ and a domain, like ana@studio.org.
                    </FieldError>
                    {(gap || state === 'failed') && (
                      <p role="alert" className="text-destructive-text text-sm">
                        {gap || 'That did not arrive. Try again in a minute.'}
                      </p>
                    )}
                  </Field>
                </Form>
              )}
            </div>
          </div>
          <section>
            <h2 className="font-semibold">What happens next</h2>
            <ol className="mt-3 max-w-2xl border-t">
              {content.next.map((n) => (
                <li
                  key={n.when}
                  className="grid gap-x-6 gap-y-0.5 border-b py-3 sm:grid-cols-[10rem_minmax(0,1fr)]"
                >
                  <span className="font-medium">{n.when}</span>
                  <span className="text-muted-foreground">{n.what}</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 max-w-[60ch] text-muted-foreground text-sm">{content.promise}</p>
          </section>
        </div>
        <div className="mx-auto w-full max-w-64 self-end max-lg:order-first max-lg:hidden lg:max-w-none">
          <Kiln taken={joined !== ''} />
        </div>
      </main>
    </div>
  )
}
