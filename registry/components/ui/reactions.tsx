'use client'

import { SmileyIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Toggle } from '@/components/ui/toggle'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/cn'

export interface ReactionKind {
  id: string
  /** What it says in words, for example "Agree". Read out, and shown while choosing. */
  label: string
  icon: ReactNode
}

export interface Reaction {
  kind: string
  /** Names, yours left out. */
  people: string[]
  mine?: boolean
}

export interface ReactionsProps extends Omit<ComponentProps<'div'>, 'children' | 'onToggle'> {
  /** The few there are to choose from. Four to six. */
  kinds: ReactionKind[]
  reactions: Reaction[]
  onToggle: (kind: string) => void
  disabled?: boolean
}

function who({ people, mine }: Reaction) {
  const names = mine ? ['You', ...people] : people
  if (names.length <= 3) return new Intl.ListFormat('en').format(names)
  return `${names.slice(0, 2).join(', ')} and ${names.length - 2} more`
}

/** Short answers that need no comment. Each one is counted and says who gave it. */
export function Reactions({ kinds, reactions, onToggle, disabled, className, ...props }: ReactionsProps) {
  const [open, setOpen] = useState(false)
  const given = kinds.flatMap((kind) => {
    const reaction = reactions.find((r) => r.kind === kind.id)
    const count = reaction ? reaction.people.length + (reaction.mine ? 1 : 0) : 0
    return reaction && count ? [{ kind, reaction, count }] : []
  })
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls
    <div
      data-slot="reactions"
      role="group"
      aria-label="Reactions"
      className={cn('flex flex-wrap items-center gap-1.5', className)}
      {...props}
    >
      {given.map(({ kind, reaction, count }) => (
        <Tooltip key={kind.id}>
          <TooltipTrigger
            render={
              <Toggle
                pressed={!!reaction.mine}
                onPressedChange={() => onToggle(kind.id)}
                disabled={disabled}
                aria-label={`${kind.label}, ${count}`}
                className="h-control-sm min-w-0 gap-1.5 border border-border px-2 tabular-nums data-pressed:border-brand-line"
              />
            }
          >
            {kind.icon}
            {count}
          </TooltipTrigger>
          <TooltipContent>{`${kind.label}: ${who(reaction)}`}</TooltipContent>
        </Tooltip>
      ))}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          disabled={disabled}
          render={
            <Button
              variant="ghost"
              size={given.length ? 'icon-sm' : 'sm'}
              // With the word there, that is the name: people who speak to their computer say what they see.
              aria-label={given.length ? 'React' : undefined}
            />
          }
          className="text-muted-foreground"
        >
          <SmileyIcon />
          {!given.length && 'React'}
        </PopoverTrigger>
        <PopoverContent align="start" className="flex w-auto flex-wrap gap-1 p-1.5">
          {kinds.map((kind) => (
            <Toggle
              key={kind.id}
              pressed={!!reactions.find((r) => r.kind === kind.id)?.mine}
              onPressedChange={() => {
                onToggle(kind.id)
                setOpen(false)
              }}
              className="gap-1.5 px-2.5"
            >
              {kind.icon}
              {kind.label}
            </Toggle>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  )
}
