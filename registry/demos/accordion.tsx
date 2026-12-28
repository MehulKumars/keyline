import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const questions = [
  ['Can I change my delivery day?', 'Yes, up to two days before. Open the order and pick another day.'],
  ['What if nobody is home?', 'The box goes in the safe place you named, with ice to last eight hours.'],
  ['How do I pause the plan?', 'Choose Pause in your account. Nothing is charged while it is paused.'],
]

export function Questions() {
  return (
    <Accordion defaultValue={['0']} className="max-w-xl">
      {questions.map(([q, a], i) => (
        <AccordionItem key={q} value={String(i)}>
          <AccordionTrigger>{q}</AccordionTrigger>
          <AccordionContent>{a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

export function WithPlus() {
  return (
    <Accordion multiple className="max-w-xl">
      {questions.map(([q, a], i) => (
        <AccordionItem key={q} value={String(i)}>
          <AccordionTrigger icon="plus">{q}</AccordionTrigger>
          <AccordionContent>{a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
