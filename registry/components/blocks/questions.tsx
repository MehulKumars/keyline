import type { ReactNode } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { cn } from '@/lib/cn'

export interface QuestionsProps {
  title: string
  /** Where to ask what is not here: a real address, and how soon someone answers. */
  contact?: ReactNode
  items: { question: string; answer: ReactNode }[]
  /** Shows every answer at once. Better for up to about five short ones. */
  open?: boolean
  className?: string
}

export function Questions({ title, contact, items, open, className }: QuestionsProps) {
  return (
    <section
      data-slot="questions"
      className={cn(
        'mx-auto grid w-full max-w-[var(--page-width,72rem)] gap-x-16 gap-y-10 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]',
        className,
      )}
    >
      <div className="grid content-start gap-4 lg:sticky lg:top-24 lg:self-start">
        <h2 className="type-display max-w-[16ch] text-3xl">{title}</h2>
        {contact && <div className="max-w-[38ch] text-muted-foreground">{contact}</div>}
      </div>
      {open ? (
        <dl className="grid gap-8">
          {items.map((q) => (
            <div key={q.question} className="grid gap-1.5">
              <dt className="font-semibold text-lg">{q.question}</dt>
              <dd className="max-w-[62ch] text-muted-foreground">{q.answer}</dd>
            </div>
          ))}
        </dl>
      ) : (
        // hiddenUntilFound: the browser's own search finds words inside closed answers.
        <Accordion multiple hiddenUntilFound defaultValue={[0]}>
          {items.map((q, i) => (
            <AccordionItem key={q.question} value={i}>
              <AccordionTrigger icon="plus" className="py-4 text-lg">
                {q.question}
              </AccordionTrigger>
              <AccordionContent className="pb-6 text-base">{q.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </section>
  )
}
