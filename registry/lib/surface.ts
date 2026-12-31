import { cva } from 'class-variance-authority'

/**
 * What every background shares. They lie behind their parent, which needs `relative isolate`,
 * and draw with the current text colour, so `tone` is the only colour decision.
 */
export const surface = /* @__PURE__ */ cva(
  'pointer-events-none absolute inset-0 -z-10 size-full overflow-clip',
  {
    variants: {
      tone: {
        /** Felt more than seen. The right one almost always. */
        quiet: 'text-border-strong',
        brand: 'text-brand-line',
        /** For small areas, or when the drawing is the subject. */
        ink: 'text-input',
      },
      /**
       * Where text will stand. The lines stop there, they are not just paler. A phone has no free side, so
       * with left and right only a strip at the bottom edge is left there.
       */
      calm: {
        none: '',
        left: '[mask-image:linear-gradient(to_right,transparent_42%,black_78%)] max-sm:[mask-image:linear-gradient(to_bottom,transparent_80%,black)]',
        right:
          '[mask-image:linear-gradient(to_left,transparent_42%,black_78%)] max-sm:[mask-image:linear-gradient(to_bottom,transparent_80%,black)]',
        top: '[mask-image:linear-gradient(to_bottom,transparent_40%,black_85%)]',
        bottom: '[mask-image:linear-gradient(to_top,transparent_40%,black_85%)]',
      },
    },
    defaultVariants: { tone: 'quiet', calm: 'none' },
  },
)

/** The same seed always gives the same drawing, on the server and in the browser. */
export function random(seed: number) {
  let a = Math.imul(seed + 1, 0x9e3779b9)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
