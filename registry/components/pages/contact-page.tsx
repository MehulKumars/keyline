'use client'

import { type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Link } from '@/components/ui/link'
import { RadioCard, RadioGroup } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { unwired } from '@/lib/unwired'

interface Need {
  id: string
  title: string
  /** The answer most people came for, before any form. */
  answer: ReactNode
  /** Leave the form out when it would only slow people down. */
  form?: {
    /** One question that saves a round of emails. */
    ask: string
    help?: string
    message: string
    button: string
  }
  reply: string
}

/** Replace with your own. Order the needs by how much of a hurry people are in. */
const content = {
  name: 'Kiln Queue',
  title: 'What do you need?',
  needs: [
    {
      id: 'hot',
      title: 'A kiln is on and something is wrong',
      answer: (
        <>
          Switch the kiln off at the wall first. Kiln Queue only watches: it cannot turn a kiln off. Then call{' '}
          <Link href="tel:+3200000000">+32 0000 0000</Link>, any hour, and we look at the readings with you.
        </>
      ),
      reply: 'No form for this one. Please call.',
    },
    {
      id: 'bill',
      title: 'A bill looks wrong',
      answer: (
        <>
          Bills for firings come from your studio, and only the studio can change them. Ask from the bill
          itself. If it is the bill for Kiln Queue, that is ours, and you can write below.
        </>
      ),
      form: {
        ask: 'Invoice number',
        help: 'Top right on the PDF. It starts with KQ.',
        message: 'What should it say instead?',
        button: 'Send to billing',
      },
      reply: 'Billing answers on working days, usually the same day.',
    },
    {
      id: 'broken',
      title: 'Something does not work',
      answer: (
        <>
          Look at the <Link href="/status">status page</Link> first: if it is there, we are already on it. If
          it is not, tell us what you saw.
        </>
      ),
      form: {
        ask: 'Which studio?',
        message: 'What did you do, and what happened?',
        button: 'Report the problem',
      },
      reply: 'We answer within one working day, and again when it is fixed.',
    },
    {
      id: 'studio',
      title: 'I want to use it in my studio',
      answer: (
        <>
          You can start without us: one kiln is free. Write if you have several kilns, a school, or a paper
          system you would like moved over.
        </>
      ),
      form: {
        ask: 'How many kilns?',
        message: 'How do you share them now?',
        button: 'Ask about a studio',
      },
      reply: 'A potter answers, within two working days.',
    },
  ] satisfies Need[] as Need[],
  address: 'Kiln Queue, Example Street 12, 9000 Ghent. There is no front desk, so write before you come by.',
}

export interface ContactPageProps {
  /** The need that is chosen when the page opens. Use it in links: /contact?about=bill. */
  about?: string
  /** Send it. Throw to show that it did not arrive. Without it the page says that nothing was sent. */
  onSend?: (about: string, values: Record<string, unknown>) => Promise<void>
}

function ContactForm({
  need,
  form,
  onSend,
}: {
  need: Need
  form: NonNullable<Need['form']>
  onSend: ContactPageProps['onSend']
}) {
  const [state, setState] = useState<'writing' | 'sending' | 'failed'>('writing')
  const [gap, setGap] = useState('')
  const [sentTo, setSentTo] = useState('')

  if (sentTo)
    return (
      <div role="status" className="border-t pt-6">
        <p className="font-semibold text-lg">Your message is with us</p>
        <p className="mt-1 max-w-[52ch] text-muted-foreground">
          The answer goes to {sentTo}. {need.reply}
        </p>
        <Button variant="outline" className="mt-5" onClick={() => setSentTo('')}>
          Write another
        </Button>
      </div>
    )

  return (
    <Form
      className="gap-5 border-t pt-6"
      onFormSubmit={async (values) => {
        if (!onSend) return setGap(unwired('ContactPage', 'onSend'))
        setState('sending')
        try {
          await onSend(need.id, values)
          setSentTo(String(values.email))
          setState('writing')
        } catch {
          setState('failed')
        }
      }}
    >
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <Field name="email">
          <FieldLabel>Your email</FieldLabel>
          <Input required type="email" autoComplete="email" />
          <FieldError match="valueMissing">Enter an address we can answer.</FieldError>
          <FieldError match="typeMismatch">This needs an @ and a domain, like ana@studio.org.</FieldError>
        </Field>
        <Field name="detail">
          <FieldLabel>{form.ask}</FieldLabel>
          <Input required />
          {form.help && <FieldDescription>{form.help}</FieldDescription>}
          <FieldError match="valueMissing">Fill this in, so we do not have to ask you for it.</FieldError>
        </Field>
      </div>
      <Field name="message">
        <FieldLabel>{form.message}</FieldLabel>
        <Textarea required rows={5} />
        <FieldError match="valueMissing">Write a sentence or two.</FieldError>
      </Field>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="submit" size="lg" loading={state === 'sending'}>
          {form.button}
        </Button>
        <p className="max-w-[40ch] text-muted-foreground text-sm">{need.reply}</p>
      </div>
      <p role="alert" className="text-destructive-text text-sm empty:hidden">
        {gap}
        {state === 'failed' && 'This did not arrive. Your text is still here: try again in a minute.'}
      </p>
    </Form>
  )
}

export function ContactPage({ about, onSend }: ContactPageProps) {
  const [chosen, setChosen] = useState(about ?? '')
  const need = content.needs.find((n) => n.id === chosen)
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-6 sm:px-6">
        <a href="/" className="rounded-sm font-semibold text-lg">
          {content.name}
        </a>
      </header>
      <main className="mx-auto grid w-full max-w-[var(--page-width,72rem)] flex-1 content-start gap-x-16 gap-y-10 px-4 pt-8 pb-20 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <h1 id="need" className="type-display text-4xl">
            {content.title}
          </h1>
          <RadioGroup
            aria-labelledby="need"
            className="mt-8"
            value={chosen}
            onValueChange={(v) => setChosen(v as string)}
          >
            {content.needs.map((n) => (
              <RadioCard key={n.id} value={n.id} title={n.title} className="p-4 text-base" />
            ))}
          </RadioGroup>
        </div>
        {/* Level with the first choice, so the eye moves straight across. */}
        <div aria-live="polite" className="lg:pt-20">
          {/* All stay in the page, only hidden, so changing the choice loses nothing that was typed. */}
          {content.needs.map((n) => (
            <section
              key={n.id}
              hidden={n.id !== chosen}
              aria-label={n.title}
              className="grid gap-8 [&[hidden]]:hidden"
            >
              <p className="max-w-[48ch] text-xl">{n.answer}</p>
              {n.form ? (
                <ContactForm need={n} form={n.form} onSend={onSend} />
              ) : (
                <p className="border-t pt-6 text-muted-foreground">{n.reply}</p>
              )}
            </section>
          ))}
          {!need && (
            <p className="max-w-[40ch] text-muted-foreground text-xl">
              Choose one, and you get the quickest way to an answer. Often that is not a form.
            </p>
          )}
        </div>
      </main>
      <footer className="border-t">
        <p className="mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-6 text-muted-foreground text-sm sm:px-6">
          {content.address}
        </p>
      </footer>
    </div>
  )
}
