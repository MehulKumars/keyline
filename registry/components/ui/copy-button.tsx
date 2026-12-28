'use client'

import { CheckIcon, CopyIcon, XIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { Button, type ButtonProps } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export interface CopyButtonProps extends Omit<ButtonProps, 'value' | 'children'> {
  /** The text that goes on the clipboard. */
  value: string
  /** The accessible name. Say what is copied when there is more than one on screen. */
  label?: string
}

const layer =
  'col-start-1 row-start-1 transition-[opacity,scale] duration-base ease-out motion-reduce:scale-100'

export function CopyButton({
  value,
  label = 'Copy',
  variant = 'ghost',
  size = 'icon-sm',
  onClick,
  ...props
}: CopyButtonProps) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    let next: 'copied' | 'failed' = 'copied'
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      next = 'failed'
    }
    setState(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 1800)
  }

  return (
    <>
      <Button
        data-slot="copy-button"
        data-state={state}
        variant={variant}
        size={size}
        aria-label={label}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) copy()
        }}
        {...props}
      >
        <span aria-hidden className="grid place-items-center">
          <CopyIcon className={cn(layer, state !== 'idle' && 'scale-50 opacity-0')} />
          <CheckIcon
            weight="bold"
            className={cn(layer, 'text-success-text', state !== 'copied' && 'scale-50 opacity-0')}
          />
          <XIcon
            weight="bold"
            className={cn(layer, 'text-destructive-text', state !== 'failed' && 'scale-50 opacity-0')}
          />
        </span>
      </Button>
      <span role="status" className="sr-only">
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Could not copy' : ''}
      </span>
    </>
  )
}
