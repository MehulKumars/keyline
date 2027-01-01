import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from '@/lib/cn'

/**
 * The mark follows the size of the name: a little taller than its capitals, with the middle of both
 * on one line. The line box is trimmed to the capitals so that "middle" means the middle of the letters.
 */
const logoVariants = /* @__PURE__ */ cva(
  'type-display inline-flex shrink-0 select-none items-center gap-[0.38em] whitespace-nowrap leading-none [text-box:trim-both_cap_alphabetic] [&>svg]:h-[1.06em] [&>svg]:w-auto [&>svg]:shrink-0',
  {
    variants: {
      size: {
        /** Inside a sidebar or a footer. */
        sm: 'text-base',
        /** Site and app headers. */
        md: 'text-xl',
        /** Sign-in pages and covers. */
        lg: 'text-3xl',
        xl: 'text-5xl',
      },
      /** `brand` colours the mark only. `plain` keeps mark and name in the colour of the text around them. */
      tone: {
        brand: '[&>svg]:text-brand-text',
        plain: '',
      },
    },
    defaultVariants: { size: 'md', tone: 'brand' },
  },
)

export interface LogoProps
  extends Omit<ComponentProps<'span'>, 'children'>,
    VariantProps<typeof logoVariants> {
  /** An inline SVG that draws with `currentColor` and has a tight `viewBox`. No width or height needed. */
  mark: ReactElement<ComponentProps<'svg'>>
  name: string
  /** Shows only the mark. The name stays for screen readers. */
  markOnly?: boolean
}

export function Logo({ mark, name, markOnly, size, tone, className, ...props }: LogoProps) {
  return (
    <span data-slot="logo" className={cn(logoVariants({ size, tone }), className)} {...props}>
      {mark}
      <span className={cn(markOnly && 'sr-only')}>{name}</span>
    </span>
  )
}
