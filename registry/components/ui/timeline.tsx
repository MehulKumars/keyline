import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Things that happened, in order. */
export function Timeline({ className, ...props }: ComponentProps<'ol'>) {
  return <ol data-slot="timeline" className={cn('grid w-full', className)} {...props} />
}

const TONE = {
  neutral: 'text-muted-foreground',
  brand: 'text-brand-text',
  success: 'text-success-text',
  warning: 'text-warning-text',
  destructive: 'text-destructive-text',
}

export function TimelineItem({
  title,
  time,
  dateTime,
  icon,
  tone = 'neutral',
  className,
  children,
  ...props
}: Omit<ComponentProps<'li'>, 'title'> & {
  title: ReactNode
  /** As shown, such as "Today, 09:14". */
  time?: string
  /** The machine readable form of `time`. */
  dateTime?: string
  /** Replaces the dot. */
  icon?: ReactNode
  tone?: keyof typeof TONE
}) {
  return (
    <li data-slot="timeline-item" className={cn('group/event flex gap-3', className)} {...props}>
      <div aria-hidden className="flex w-5 flex-col items-center">
        <span className={cn('flex h-[1lh] items-center text-sm [&_svg]:size-4', TONE[tone])}>
          {icon ?? <span className="size-2 rounded-full bg-current" />}
        </span>
        <span className="my-1 w-px flex-1 bg-border group-last/event:hidden" />
      </div>
      <div className="wrap-break-word grid min-w-0 flex-1 content-start gap-0.5 pb-6 text-sm group-last/event:pb-0">
        <p className="font-medium">{title}</p>
        {time && (
          <time dateTime={dateTime} className="text-muted-foreground text-xs">
            {time}
          </time>
        )}
        {children && <div className="mt-1 text-muted-foreground">{children}</div>}
      </div>
    </li>
  )
}
