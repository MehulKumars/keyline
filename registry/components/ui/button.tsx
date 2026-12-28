import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

export const buttonVariants = cva(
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
        sm: 'h-control-sm gap-1.5 rounded-sm px-2.5 text-sm has-[>svg:first-child]:pl-2 has-[>svg:last-child]:pr-2 [&_svg]:size-3.5',
        md: 'h-control-md gap-2 rounded-md px-3.5 text-sm has-[>svg:first-child]:pl-3 has-[>svg:last-child]:pr-3 [&_svg]:size-4',
        lg: 'h-control-lg gap-2 rounded-lg px-5 text-base has-[>svg:first-child]:pl-4 has-[>svg:last-child]:pr-4 [&_svg]:size-[1.125em]',
        'icon-sm': 'size-control-sm rounded-sm [&_svg]:size-4',
        icon: 'size-control-md rounded-md [&_svg]:size-[1.125rem]',
        'icon-lg': 'size-control-lg rounded-lg [&_svg]:size-5',
      },
    },
    compoundVariants: [{ variant: 'link', className: 'h-auto px-0' }],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export interface ButtonProps
  extends Omit<ButtonPrimitive.Props, 'className'>,
    VariantProps<typeof buttonVariants> {
  className?: string
  /** Shows a spinner over the label. The width stays the same and clicks are ignored. */
  loading?: boolean
}

export function Button({ className, variant, size, loading, disabled, children, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      focusableWhenDisabled={loading}
      className={cn(
        buttonVariants({ variant, size }),
        loading && 'opacity-100 data-disabled:opacity-100',
        className,
      )}
      {...props}
    >
      {loading ? (
        <>
          <span className="invisible contents [&>*]:invisible">{children}</span>
          <span className="absolute inset-0 grid place-items-center">
            <Spinner />
          </span>
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  )
}
