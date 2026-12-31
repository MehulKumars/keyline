import { cva } from 'class-variance-authority'

/** Apart from Button so that server files can call it: <a className={buttonVariants({ size: 'lg' })}>. */
export const buttonVariants = /* @__PURE__ */ cva(
  [
    'pressable hit-area inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-medium',
    'disabled:opacity-45 data-disabled:opacity-45 aria-busy:cursor-progress',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        /** The one action the screen exists for. One per view. */
        primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        /** Everything that sits next to the primary action. */
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary-hover',
        // In a dark popup the page colour would look like a hole, so there it is only a line.
        outline: [
          'border border-border-strong bg-background text-foreground hover:bg-muted',
          'dark:in-[.bg-popover]:bg-transparent dark:in-[.bg-popover]:hover:bg-accent',
        ],
        ghost: 'text-foreground hover:bg-accent',
        /** Marks something as on, or invites without shouting. */
        soft: 'bg-brand-soft text-brand-text hover:bg-brand-soft-hover',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive-hover',
        link: 'h-auto rounded-sm px-0 text-brand-text underline decoration-brand-line underline-offset-4 hover:decoration-current active:scale-100',
      },
      size: {
        /** Inside a row or a chip, where a small button would make the line higher. */
        xs: 'h-control-xs gap-1 rounded-sm px-1.5 text-xs [&_svg]:size-3.5',
        sm: 'h-control-sm gap-1.5 rounded-sm px-2.5 text-sm has-[>svg:first-child]:pl-2 has-[>svg:last-child]:pr-2 [&_svg]:size-3.5',
        md: 'h-control-md gap-2 rounded-md px-3.5 text-sm has-[>svg:first-child]:pl-3 has-[>svg:last-child]:pr-3 [&_svg]:size-4',
        lg: 'h-control-lg gap-2 rounded-lg px-5 text-base has-[>svg:first-child]:pl-4 has-[>svg:last-child]:pr-4 [&_svg]:size-[1.125em]',
        'icon-xs': 'size-control-xs rounded-sm [&_svg]:size-4',
        'icon-sm': 'size-control-sm rounded-sm [&_svg]:size-4',
        icon: 'size-control-md rounded-md [&_svg]:size-[1.125rem]',
        'icon-lg': 'size-control-lg rounded-lg [&_svg]:size-5',
      },
    },
    compoundVariants: [{ variant: 'link', className: 'h-auto px-0' }],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)
