'use client'

import { type ComponentProps, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

export interface ScrollStepsProps extends Omit<ComponentProps<'div'>, 'children'> {
  steps: { title: string; text: ReactNode }[]
  /**
   * Draws the state after that step, counted from 0. Keep every element in the drawing the whole time and
   * change only its opacity and transform, so going back works as well as going on.
   */
  drawing: (step: number) => ReactNode
}

/**
 * The drawing stays in view and follows the step being read. Nothing is tied to the scroll distance, so a
 * fast scroll never leaves it half way. Without scripts it is a numbered list beside the finished drawing.
 */
export function ScrollSteps({ steps, drawing, className, ...props }: ScrollStepsProps) {
  const list = useRef<HTMLOListElement>(null)
  const [step, setStep] = useState(steps.length - 1)
  const [live, setLive] = useState(false)

  useLayoutEffect(() => {
    setStep(0)
    setLive(true)
  }, [])

  useEffect(() => {
    const items = [...(list.current?.children ?? [])]
    // A thin reading line a little under the middle. Whatever step lies on it is the one being read.
    const reading = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setStep(items.indexOf(entry.target))
      },
      { rootMargin: '-58% 0px -41% 0px' },
    )
    for (const item of items) reading.observe(item)
    return () => reading.disconnect()
  }, [])

  return (
    <div
      data-slot="scroll-steps"
      className={cn('grid md:grid-cols-2 md:gap-12 lg:gap-20', className)}
      {...props}
    >
      <div className="sticky top-0 z-10 self-start border-border border-b bg-background py-4 md:order-last md:border-b-0 md:py-[12vh]">
        {drawing(step)}
      </div>
      <ol ref={list} className="md:pb-[20vh]">
        {steps.map((s, i) => (
          <li
            key={s.title}
            aria-current={live && i === step ? 'step' : undefined}
            className="grid min-h-[44vh] content-center gap-2 py-8 md:min-h-[60vh]"
          >
            <h3
              className={cn(
                'font-semibold text-xl transition-colors duration-panel',
                live && i !== step && 'text-muted-foreground',
              )}
            >
              {i + 1}. {s.title}
            </h3>
            <div className="max-w-[46ch] text-muted-foreground">{s.text}</div>
          </li>
        ))}
      </ol>
    </div>
  )
}
