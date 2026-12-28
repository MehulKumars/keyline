'use client'

import { Collapsible } from '@base-ui/react/collapsible'
import { CaretDownIcon, CheckIcon, XIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/cn'

export interface SetupTask {
  id: string
  title: string
  /** Why it is worth doing, and how long it takes. */
  description?: ReactNode
  /** The button or link that starts it. */
  action?: ReactNode
  done: boolean
}

export interface SetupChecklistProps {
  tasks: SetupTask[]
  title?: string
  /** Shown when all are done. */
  finished?: ReactNode
  /** Turns on a button to put the list away. */
  onDismiss?: () => void
  className?: string
}

/** The first days' tasks. The next one is open, the rest are one line each. */
export function SetupChecklist({
  tasks,
  title = 'Finish setting up',
  finished = 'Everything is set up.',
  onDismiss,
  className,
}: SetupChecklistProps) {
  const done = tasks.filter((t) => t.done).length
  const next = tasks.find((t) => !t.done)?.id ?? null
  // Follows the next task until the person opens another one.
  const [chosen, setChosen] = useState<string | null | undefined>()
  const open = chosen === undefined || tasks.find((t) => t.id === chosen)?.done ? next : chosen
  const all = done === tasks.length

  return (
    <section
      data-slot="setup-checklist"
      aria-label={title}
      className={cn('panel w-full max-w-md overflow-hidden', className)}
    >
      <div className="grid gap-3 p-4 pb-3">
        <div className="flex items-center gap-3">
          <h2 className="font-semibold text-base">{all ? finished : title}</h2>
          <span className="ml-auto text-muted-foreground text-sm tabular-nums">
            {done} of {tasks.length}
          </span>
          {onDismiss && (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Put this list away"
              className="-my-1 -mr-1.5 text-muted-foreground"
              onClick={onDismiss}
            >
              <XIcon />
            </Button>
          )}
        </div>
        <Progress aria-label={title} value={done} max={tasks.length} />
      </div>
      <ol className="divide-y divide-border border-t">
        {tasks.map((task) => {
          const mark = (
            <span
              className={cn(
                'grid size-5 shrink-0 place-items-center rounded-full',
                task.done ? 'bg-brand text-brand-foreground' : 'border border-input',
              )}
            >
              {task.done && <CheckIcon aria-hidden weight="bold" className="size-3" />}
            </span>
          )
          if (task.done)
            return (
              <li key={task.id} className="flex items-center gap-3 px-4 py-2.5 text-muted-foreground text-sm">
                {mark}
                <span className="sr-only">Done:</span>
                {task.title}
              </li>
            )
          return (
            <li key={task.id}>
              <Collapsible.Root open={open === task.id} onOpenChange={(on) => setChosen(on ? task.id : null)}>
                <Collapsible.Trigger className="group flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left font-medium text-sm -outline-offset-2 hover:bg-muted pointer-coarse:py-3">
                  {mark}
                  <span className="min-w-0 flex-1">{task.title}</span>
                  <CaretDownIcon
                    aria-hidden
                    className="size-4 shrink-0 text-muted-foreground transition-[rotate] duration-base group-data-panel-open:rotate-180"
                  />
                </Collapsible.Trigger>
                <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-base ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
                  <div className="grid justify-items-start gap-3 pr-4 pb-4 pl-12 text-sm">
                    {task.description && <p className="text-muted-foreground">{task.description}</p>}
                    {task.action}
                  </div>
                </Collapsible.Panel>
              </Collapsible.Root>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
