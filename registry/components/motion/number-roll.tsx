'use client'

import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { type ComponentProps, type CSSProperties, useState } from 'react'
import { cn } from '@/lib/cn'
import { ease } from '@/lib/motion'

// A number the browser knows how to animate. One property per digit, and CSS places all ten numerals from it.
if (typeof CSS !== 'undefined' && 'registerProperty' in CSS) {
  try {
    CSS.registerProperty({ name: '--turn', syntax: '<number>', inherits: true, initialValue: '0' })
  } catch {
    // Already registered, for example after a hot reload.
  }
}

const NUMERALS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

/** Keeps counting past 9 so a digit turns on in the direction of the change and never spins back. */
function Digit({ digit, rising }: { digit: number; rising: boolean }) {
  const [wheel, setWheel] = useState({ digit, turn: digit })
  if (wheel.digit !== digit) {
    const up = (digit - wheel.digit + 10) % 10
    setWheel({ digit, turn: wheel.turn + (rising ? up : up - 10) })
  }
  return (
    <span className="relative inline-block tabular-nums">
      <span className="invisible">0</span>
      <span
        className={cn(
          'absolute inset-x-0 -inset-y-[0.12em]',
          '[clip-path:inset(0)] [mask-image:linear-gradient(transparent,#000_20%,#000_80%,transparent)]',
          'transition-[--turn] duration-(--roll) ease-out motion-reduce:transition-none',
        )}
        style={{ '--turn': wheel.turn } as CSSProperties}
      >
        {NUMERALS.map((n) => (
          <span
            key={n}
            className="absolute inset-0 grid place-items-center"
            style={{ translate: `0 calc((mod(${n} - var(--turn) + 5, 10) - 5) * 100%)` }}
          >
            {n}
          </span>
        ))}
      </span>
    </span>
  )
}

export interface NumberRollProps extends Omit<ComponentProps<'span'>, 'children'> {
  value: number
  /** Same options as Intl.NumberFormat: currency, unit, digits after the point. */
  format?: Intl.NumberFormatOptions
  locale?: string
  /** Milliseconds for a full turn. Keep it under 800 so the number can be read. */
  duration?: number
}

export function NumberRoll({
  value,
  format,
  locale = 'en',
  duration = 600,
  className,
  style,
  ...props
}: NumberRollProps) {
  const [seen, setSeen] = useState({ value, rising: true })
  if (seen.value !== value) setSeen({ value, rising: value > seen.value })
  const rising = seen.value === value ? seen.rising : value > seen.value

  const formatter = new Intl.NumberFormat(locale, format)
  // Digits are counted from the decimal point, so the tens stay the tens when a hundred appears.
  const parts = formatter.formatToParts(value)
  const whole = parts.reduce((n, p) => n + (p.type === 'integer' ? p.value.length : 0), 0)
  let place = whole
  const signs = parts.flatMap((part, i) => {
    if (part.type !== 'integer' && part.type !== 'fraction')
      return {
        key: part.type === 'group' ? `group${place}` : `${part.type}${i > 0 ? 'b' : 'a'}`,
        text: part.value,
      }
    return [...part.value].map((text) => ({ key: `place${place--}`, text, digit: Number(text) }))
  })

  return (
    <span
      data-slot="number-roll"
      className={cn('relative inline-flex whitespace-pre', className)}
      style={{ '--roll': `${duration}ms`, ...style } as CSSProperties}
      {...props}
    >
      <span className="sr-only">{formatter.format(value)}</span>
      <span aria-hidden="true" className="inline-flex select-none">
        <MotionConfig reducedMotion="user">
          <AnimatePresence initial={false}>
            {signs.map((s) => (
              <motion.span
                key={s.key}
                className="inline-block"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 'auto', opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: duration / 2000, ease: ease.out }}
              >
                {'digit' in s ? <Digit digit={s.digit as number} rising={rising} /> : s.text}
              </motion.span>
            ))}
          </AnimatePresence>
        </MotionConfig>
      </span>
    </span>
  )
}
