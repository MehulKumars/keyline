'use client'

import { CheckCircleIcon, InfoIcon, WarningCircleIcon, WarningIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

const TONE = {
  info: { Icon: InfoIcon, box: 'bg-info-soft border-info-line', icon: 'text-info-text' },
  success: { Icon: CheckCircleIcon, box: 'bg-success-soft border-success-line', icon: 'text-success-text' },
  warning: { Icon: WarningIcon, box: 'bg-warning-soft border-warning-line', icon: 'text-warning-text' },
  destructive: {
    Icon: WarningCircleIcon,
    box: 'bg-destructive-soft border-destructive-line',
    icon: 'text-destructive-text',
  },
}

export interface AlertProps extends ComponentProps<'div'> {
  variant?: keyof typeof TONE
  /** Replaces the icon of the variant. */
  icon?: ReactNode
}

/**
 * A message that stays in the page. Pass role="alert" when it appears after an action
 * and must be read out at once.
 */
export function Alert({ className, variant = 'info', icon, children, ...props }: AlertProps) {
  const { Icon, box, icon: ink } = TONE[variant]
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      className={cn('flex w-full gap-3 rounded-lg border p-4 text-foreground text-sm', box, className)}
      {...props}
    >
      <span aria-hidden className={cn('flex h-[1lh] shrink-0 items-center [&_svg]:size-4.5', ink)}>
        {icon ?? <Icon weight="bold" />}
      </span>
      <span className="sr-only">{variant === 'destructive' ? 'Error' : variant}:</span>
      <div className="wrap-break-word grid min-w-0 flex-1 gap-1">{children}</div>
    </div>
  )
}

export function AlertTitle({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="alert-title" className={cn('font-semibold', className)} {...props} />
}

export function AlertDescription({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-description" className={cn(className)} {...props} />
}

export function AlertActions({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="alert-actions" className={cn('mt-2 flex flex-wrap gap-2', className)} {...props} />
}
