'use client'

import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion'
import { CaretDownIcon, PlusIcon } from '@phosphor-icons/react'
import { cn } from '@/lib/cn'

type Styled<T> = Omit<T, 'className'> & { className?: string }

export function Accordion({ className, ...props }: Styled<AccordionPrimitive.Root.Props>) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn('w-full divide-y border-y', className)}
      {...props}
    />
  )
}

export function AccordionItem({ className, ...props }: Styled<AccordionPrimitive.Item.Props>) {
  return <AccordionPrimitive.Item data-slot="accordion-item" className={cn(className)} {...props} />
}

export function AccordionTrigger({
  className,
  children,
  icon = 'chevron',
  ...props
}: Styled<AccordionPrimitive.Trigger.Props> & { icon?: 'chevron' | 'plus' }) {
  const Icon = icon === 'plus' ? PlusIcon : CaretDownIcon
  return (
    <AccordionPrimitive.Header className="m-0 flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          'group flex min-h-control-lg flex-1 cursor-pointer items-center justify-between gap-4 rounded-sm py-3 text-left font-medium text-base',
          'data-disabled:opacity-45',
          className,
        )}
        {...props}
      >
        <span className="min-w-0 wrap-anywhere">{children}</span>
        <Icon
          aria-hidden
          className={cn(
            'size-4 shrink-0 text-muted-foreground transition-[rotate] duration-base ease-out group-hover:text-foreground motion-reduce:transition-none',
            icon === 'plus' ? 'group-data-panel-open:rotate-45' : 'group-data-panel-open:rotate-180',
          )}
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

export function AccordionContent({ className, children, ...props }: Styled<AccordionPrimitive.Panel.Props>) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className="h-(--accordion-panel-height) overflow-hidden text-muted-foreground text-sm transition-[height] duration-base ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div className={cn('max-w-[65ch] pr-8 pb-4', className)}>{children}</div>
    </AccordionPrimitive.Panel>
  )
}
