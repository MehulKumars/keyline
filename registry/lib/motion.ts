import type { Transition, Variants } from 'motion/react'

/**
 * Shared movement. Pick by what is moving, never by feel:
 * press and hover use CSS (`pressable`, `duration-quick`), everything below is for Motion.
 */
export const ease = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.77, 0, 0.175, 1],
  drawer: [0.32, 0.72, 0, 1],
} as const

export const spring = {
  /** Small things that must feel instant: tabs, toggles, icon swaps. */
  snap: { type: 'spring', visualDuration: 0.22, bounce: 0 },
  /** Panels and cards that move or resize. */
  settle: { type: 'spring', visualDuration: 0.38, bounce: 0.08 },
  /** Things the person throws or drags. */
  carry: { type: 'spring', visualDuration: 0.45, bounce: 0.2 },
} as const satisfies Record<string, Transition>

/** Leaving is always faster than arriving. */
export const enter = { duration: 0.3, ease: ease.out } as const satisfies Transition
export const exit = { duration: 0.16, ease: ease.out } as const satisfies Transition

/** For lists: 40ms apart, and never more than 8 items in a row, so nobody waits. */
export const stagger = (index: number, step = 0.04, most = 8) => Math.min(index, most) * step

export const rise: Variants = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: enter },
  gone: { opacity: 0, y: -4, transition: exit },
}
