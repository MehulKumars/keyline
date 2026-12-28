'use client'

import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { StarIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { cn } from '@/lib/cn'

const sizes = { sm: 'size-4', md: 'size-6' }

export interface RatingProps {
  /** What is being rated, read by screen readers. */
  label: string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  max?: number
  /** A word for each star, from worst to best. The chosen one shows beside the stars. */
  words?: string[]
  name?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

/** Choose one to five stars. They are real radio buttons, so arrow keys and forms work. */
export function Rating({
  label,
  value,
  defaultValue,
  onValueChange,
  max = 5,
  words,
  name,
  required,
  disabled,
  className,
}: RatingProps) {
  const [own, setOwn] = useState(defaultValue ?? 0)
  const [hover, setHover] = useState(0)
  const chosen = value ?? own
  const shown = hover || chosen
  return (
    <div data-slot="rating" className={cn('flex flex-wrap items-center gap-x-3 gap-y-1', className)}>
      <RadioGroup<number | null>
        aria-label={label}
        name={name}
        required={required}
        disabled={disabled}
        value={chosen || null}
        onValueChange={(next) => {
          if (!next) return
          setOwn(next)
          onValueChange?.(next)
        }}
        onPointerLeave={() => setHover(0)}
        className="-ml-1.5 flex data-disabled:opacity-45"
      >
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <Radio.Root
            key={n}
            value={n}
            aria-label={`${n} of ${max}${words?.[n - 1] ? `, ${words[n - 1]}` : ''}`}
            onPointerEnter={(event) => event.pointerType === 'mouse' && !disabled && setHover(n)}
            className={cn(
              'pressable grid size-9 cursor-pointer place-items-center rounded-md pointer-coarse:size-11',
              n <= shown ? 'text-active' : 'text-muted-foreground',
            )}
          >
            <StarIcon aria-hidden weight={n <= shown ? 'fill' : 'regular'} className={sizes.md} />
          </Radio.Root>
        ))}
      </RadioGroup>
      {words && (
        <span aria-hidden className="text-muted-foreground text-sm">
          {words[shown - 1] ?? 'Not rated yet'}
        </span>
      )}
    </div>
  )
}

/** A rating to read, in half steps. It is one picture with one name, not five controls. */
export function RatingValue({
  value,
  max = 5,
  size = 'sm',
  className,
}: {
  value: number
  max?: number
  size?: keyof typeof sizes
  className?: string
}) {
  const half = Math.round(value * 2) / 2
  return (
    <span
      data-slot="rating-value"
      role="img"
      aria-label={`${Math.round(value * 10) / 10} of ${max} stars`}
      className={cn('inline-flex shrink-0 gap-0.5', className)}
    >
      {Array.from({ length: max }, (_, i) => {
        const part = Math.min(1, Math.max(0, half - i))
        return (
          <span key={i} aria-hidden className={cn('relative', sizes[size])}>
            <StarIcon className="absolute inset-0 size-full text-input" />
            {part > 0 && (
              <StarIcon
                weight="fill"
                style={{ clipPath: part < 1 ? 'inset(0 50% 0 0)' : undefined }}
                className="absolute inset-0 size-full text-active"
              />
            )}
          </span>
        )
      })}
    </span>
  )
}
