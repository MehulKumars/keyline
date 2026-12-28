'use client'

import { Input } from '@base-ui/react/input'
import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'
import { type ComponentProps, useId, useState } from 'react'
import { controlClass } from '@/components/ui/input'
import { cn } from '@/lib/cn'

/**
 * Scores only length and variety of characters. It does not know whether the
 * password is common or leaked, so it must never be the only check.
 */
export function passwordStrength(value: string) {
  if (!value) return { score: 0, hint: 'Use 12 or more characters.' }
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((k) => k.test(value)).length
  const distinct = new Set(value).size
  if (value.length < 8) return { score: 1, hint: 'Short. Add more characters.' }
  if (distinct < 5) return { score: 1, hint: 'Repeats a lot. Mix in other characters.' }
  if (value.length >= 16 || (value.length >= 12 && kinds >= 3))
    return { score: 3, hint: 'Long and varied enough.' }
  return { score: 2, hint: 'Fair. A few more words would help.' }
}

export type PasswordFieldProps = Omit<ComponentProps<'input'>, 'type'> & {
  /** Shows a bar and a sentence about length and variety. For new passwords only. */
  strength?: boolean
}

/** A password box with a show and hide button. */
export function PasswordField({
  className,
  strength,
  disabled,
  onChange,
  autoComplete = 'current-password',
  ...props
}: PasswordFieldProps) {
  const [typed, setTyped] = useState(String(props.value ?? props.defaultValue ?? ''))
  const [shown, setShown] = useState(false)
  const hintId = useId()
  const current = props.value === undefined ? typed : String(props.value)
  const { score, hint } = passwordStrength(current)
  return (
    <div data-slot="password-field" className={cn('grid w-full gap-1.5', className)}>
      <div
        className={cn(
          controlClass,
          'flex h-control-md items-center pr-[0.1875rem]',
          'has-[input:focus-visible]:border-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring has-[input:focus-visible]:-outline-offset-1',
          'has-[input[data-invalid]]:border-destructive has-[input[aria-invalid=true]]:border-destructive has-[input:disabled]:bg-muted has-[input:disabled]:opacity-55',
        )}
      >
        <Input
          {...(props as object)}
          type={shown ? 'text' : 'password'}
          disabled={disabled}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby={strength ? hintId : undefined}
          onChange={(event) => {
            setTyped(event.currentTarget.value)
            onChange?.(event)
          }}
          className="h-full min-w-0 flex-1 bg-transparent px-3 outline-none placeholder:text-muted-foreground focus-visible:outline-none"
        />
        <button
          type="button"
          aria-label="Show password"
          aria-pressed={shown}
          disabled={disabled}
          onClick={() => setShown(!shown)}
          className="hit-area grid aspect-square h-[calc(100%-0.375rem)] shrink-0 cursor-pointer place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          {shown ? <EyeSlashIcon className="size-4" /> : <EyeIcon className="size-4" />}
        </button>
      </div>
      {strength && (
        <>
          <div aria-hidden="true" className="grid grid-cols-3 gap-1">
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={cn(
                  'h-1 rounded-full bg-secondary-hover',
                  score >= step &&
                    (score === 1 ? 'bg-destructive' : score === 2 ? 'bg-warning' : 'bg-success'),
                )}
              />
            ))}
          </div>
          <p id={hintId} aria-live="polite" className="text-muted-foreground text-xs">
            {hint}
          </p>
        </>
      )}
    </div>
  )
}
