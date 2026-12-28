'use client'

import { useRender } from '@base-ui/react/use-render'
import { ArrowUpRightIcon } from '@phosphor-icons/react'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface LinkProps extends useRender.ComponentProps<'a'> {
  /** Opens in a new tab and shows a small mark saying so. */
  external?: boolean
  /** `quiet` for lists and footers where every line is a link: underlined on hover only. */
  variant?: 'inline' | 'quiet'
}

/** Pass `render={<RouterLink to="/x" />}` to use it with a router. */
export function Link({ className, external, variant = 'inline', render, children, ...props }: LinkProps) {
  return useRender({
    render: render ?? <AppLink />,
    props: {
      'data-slot': 'link',
      ...(external && { target: '_blank', rel: 'noreferrer' }),
      ...props,
      className: cn(
        'rounded-xs underline underline-offset-4 transition-colors duration-quick',
        variant === 'inline'
          ? 'text-brand-text decoration-brand-line hover:decoration-current'
          : 'text-muted-foreground decoration-transparent hover:text-foreground hover:decoration-current',
        className,
      ),
      children: (
        <>
          {children}
          {external && (
            <>
              <ArrowUpRightIcon aria-hidden weight="bold" className="ml-0.5 inline size-[0.75em]" />
              <span className="sr-only"> (opens in a new tab)</span>
            </>
          )}
        </>
      ),
    },
  })
}
