'use client'

import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import { Children, type ComponentProps, createContext, use } from 'react'
import { cn } from '@/lib/cn'

const SIZE = {
  xs: 'size-6 text-xs',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-lg',
}

export type AvatarSize = keyof typeof SIZE

/* Series tints, not status colours, so nobody reads "red" into a person. */
const TINT = ['bg-chart-1/22', 'bg-chart-2/22', 'bg-chart-3/22', 'bg-chart-4/22', 'bg-chart-5/22']

const GroupSize = /* @__PURE__ */ createContext<AvatarSize | undefined>(undefined)

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const picked = words.length > 1 ? [words[0], words.at(-1)] : words
  return picked.map((w) => [...(w as string)][0]?.toUpperCase() ?? '').join('')
}

/** The same name always gets the same tint. */
function tint(name: string) {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + (ch.codePointAt(0) ?? 0)) >>> 0
  return TINT[hash % TINT.length]
}

export interface AvatarProps {
  /** The person or team. Used for the initials, their colour and the spoken name. */
  name: string
  src?: string
  size?: AvatarSize
  className?: string
}

export function Avatar({ name, src, size, className }: AvatarProps) {
  const inherited = use(GroupSize)
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      role="img"
      aria-label={name}
      title={name}
      className={cn(
        'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-card font-medium text-foreground',
        SIZE[size ?? inherited ?? 'md'],
        className,
      )}
    >
      {src && (
        <AvatarPrimitive.Image src={src} alt="" className="image-edge size-full rounded-full object-cover" />
      )}
      <AvatarPrimitive.Fallback className={cn('grid size-full place-items-center', tint(name))}>
        <span aria-hidden>{initials(name)}</span>
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}

export interface AvatarGroupProps extends ComponentProps<'div'> {
  /** How many faces to show before the rest become a count. */
  max?: number
  /** The real number of people, when you only pass the first few. */
  total?: number
  size?: AvatarSize
}

export function AvatarGroup({
  className,
  children,
  max = 4,
  total,
  size = 'sm',
  ...props
}: AvatarGroupProps) {
  const all = Children.toArray(children)
  const shown = all.slice(0, max)
  const rest = (total ?? all.length) - shown.length
  return (
    <GroupSize value={size}>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls, this is a set of pictures */}
      <div
        data-slot="avatar-group"
        role="group"
        className={cn('flex items-center -space-x-1.5 *:ring-2 *:ring-background', className)}
        {...props}
      >
        {shown}
        {rest > 0 && (
          <span
            className={cn(
              'inline-flex shrink-0 items-center justify-center rounded-full bg-accent font-medium text-muted-foreground tabular-nums',
              SIZE[size],
              'w-auto min-w-8 px-1.5',
              size === 'xs' && 'min-w-6',
              size === 'md' && 'min-w-10',
              size === 'lg' && 'min-w-14',
            )}
          >
            <span aria-hidden>+{new Intl.NumberFormat('en', { notation: 'compact' }).format(rest)}</span>
            <span className="sr-only">and {rest} more</span>
          </span>
        )}
      </div>
    </GroupSize>
  )
}
