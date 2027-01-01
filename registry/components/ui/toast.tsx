'use client'

import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import { CheckCircleIcon, InfoIcon, WarningCircleIcon, WarningIcon, XIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

const manager = /* @__PURE__ */ ToastPrimitive.createToastManager()

export interface ToastOptions {
  description?: ReactNode
  /** A way back, such as Undo. The toast closes once it is used. */
  action?: { label: string; onClick: () => void }
  /** Milliseconds on screen. 0 keeps it until dismissed. */
  timeout?: number
  /** Reuse an id to change a toast that is already showing. */
  id?: string
}

function show(type: string | undefined, title: ReactNode, { action, ...options }: ToastOptions = {}) {
  const id: string = manager.add({
    ...options,
    // Said out loud, or a reused id keeps the words of the toast before.
    description: options.description,
    title,
    type,
    priority: type === 'error' ? 'high' : 'low',
    // Someone needs time to reach the button.
    timeout: options.timeout ?? (action || type === 'error' ? 8000 : 5000),
    actionProps: action && {
      children: action.label,
      onClick: () => {
        action.onClick()
        manager.close(id)
      },
    },
  })
  return id
}

/** Says what just happened. Call it from anywhere; render one `<Toaster />` near the root. */
export const toast = /* @__PURE__ */ Object.assign(
  (title: ReactNode, options?: ToastOptions) => show(undefined, title, options),
  {
    success: (title: ReactNode, options?: ToastOptions) => show('success', title, options),
    error: (title: ReactNode, options?: ToastOptions) => show('error', title, options),
    warning: (title: ReactNode, options?: ToastOptions) => show('warning', title, options),
    info: (title: ReactNode, options?: ToastOptions) => show('info', title, options),
    /** One toast that goes from a spinner to the result. */
    promise: <T,>(
      promise: Promise<T>,
      text: {
        loading: string
        success: string | ((value: T) => string)
        error: string | ((error: unknown) => string)
      },
    ) => {
      const done = manager.promise(promise, text)
      // The toast has told the person. Whoever awaits it still gets the error.
      done.catch(() => {})
      return done
    },
    dismiss: (id?: string) => manager.close(id),
  },
)

const ICONS: Record<string, ReactNode> = {
  success: <CheckCircleIcon weight="fill" className="text-success-text" />,
  error: <WarningCircleIcon weight="fill" className="text-destructive-text" />,
  warning: <WarningIcon weight="fill" className="text-warning-text" />,
  info: <InfoIcon weight="fill" className="text-info-text" />,
  loading: <Spinner />,
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()
  return toasts.map((item) => (
    <ToastPrimitive.Root
      // It has the role of a dialog, but the page goes on under it, so its shortcuts have to go on too.
      data-hotkeys="on"
      key={item.id}
      toast={item}
      swipeDirection={['right', 'down']}
      data-slot="toast"
      className={cn(
        'absolute right-0 bottom-0 z-[calc(100-var(--toast-index))] w-full origin-bottom select-none rounded-lg bg-popover text-popover-foreground shadow-md outline-none',
        '[--front:var(--toast-frontmost-height,var(--toast-height))] [--scale:calc(1-var(--toast-index)*0.05)]',
        'h-(--front) data-expanded:h-(--toast-height)',
        '[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-index)*0.75rem-(1-var(--scale))*var(--front)))_scale(var(--scale))]',
        'data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-var(--toast-offset-y)-var(--toast-index)*0.5rem))]',
        'transition-[transform,opacity,height] duration-drawer ease-drawer data-swiping:duration-0',
        'data-starting-style:[transform:translateY(120%)] data-ending-style:opacity-0 data-limited:opacity-0',
        'data-ending-style:data-[swipe-direction=right]:[transform:translateX(120%)]',
        'data-ending-style:not-data-swipe-direction:[transform:translateY(60%)]',
        'data-ending-style:data-[swipe-direction=down]:[transform:translateY(120%)]',
        // Keeps the pointer inside the stack while crossing the gap between two toasts.
        'after:absolute after:inset-x-0 after:bottom-full after:h-2',
        'motion-reduce:duration-0',
      )}
    >
      <ToastPrimitive.Content className="flex items-start gap-3 overflow-hidden p-4 pr-11 transition-opacity duration-base data-behind:opacity-0 data-expanded:opacity-100">
        {item.type && ICONS[item.type] && (
          <span className="mt-0.5 grid size-4 shrink-0 place-items-center [&_svg]:size-4">
            {ICONS[item.type]}
          </span>
        )}
        <div className="grid min-w-0 flex-1 gap-0.5 text-sm">
          <ToastPrimitive.Title className="wrap-anywhere font-medium" />
          <ToastPrimitive.Description className="wrap-anywhere text-muted-foreground" />
          <ToastPrimitive.Action
            render={<Button variant="outline" size="sm" />}
            className="mt-2 justify-self-start"
          />
        </div>
        <ToastPrimitive.Close
          aria-label="Dismiss"
          render={<Button variant="ghost" size="icon-sm" />}
          className="absolute top-[calc(--spacing(4)+(var(--text-sm)*var(--text-sm--line-height)-var(--control-sm))/2)] right-[calc(--spacing(4)-(var(--control-sm)-1rem)/2)] text-muted-foreground"
        >
          <XIcon />
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  ))
}

export function Toaster({ limit = 3, className }: { limit?: number; className?: string }) {
  return (
    <ToastPrimitive.Provider toastManager={manager} limit={limit}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          data-slot="toaster"
          className={cn(
            'fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-sm sm:left-auto sm:w-96',
            className,
          )}
        >
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}
