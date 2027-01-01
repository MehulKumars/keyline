import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/** Teaches tailwind-merge the names Kulfi UI adds, so a later class always wins. */
const merge = /* @__PURE__ */ extendTailwindMerge<'press-duration'>({
  extend: {
    theme: {
      spacing: ['control-xs', 'control-sm', 'control-md', 'control-lg'],
      shadow: ['panel'],
    },
    classGroups: {
      duration: [{ duration: ['press', 'quick', 'base', 'panel', 'drawer'] }],
      rounded: [{ 'rounded-inner': [(v: string) => !Number.isNaN(Number(v))] }],
    },
  },
})

/** Joins class names. Later classes win over earlier ones. */
export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs))
}
