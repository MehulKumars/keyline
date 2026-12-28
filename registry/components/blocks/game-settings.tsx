'use client'

import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from 'react'
import { GameMenu, type GameMenuItem } from '@/components/blocks/game-menu'
import { cn } from '@/lib/cn'

export type SettingValue = number | string | boolean
export type SettingValues = Record<string, SettingValue>

export type GameSetting = {
  id: string
  label: string
  /** What it does to the game, and what it costs. */
  hint?: string
} & (
  | { kind: 'range'; min?: number; max?: number; step?: number }
  | { kind: 'choice'; options: string[] }
  | { kind: 'switch' }
)

export interface GameSettingsSection {
  id: string
  label: string
  /** One line about it in the list of sections. */
  hint?: string
  settings: GameSetting[]
}

export interface GameSettingsProps extends Omit<ComponentProps<'div'>, 'title' | 'onChange'> {
  sections: GameSettingsSection[]
  values: SettingValues
  /** Called at once. There is no Save: the player sees and hears the change. */
  onChange: (id: string, value: SettingValue) => void
  defaults: SettingValues
  /** Shows what a setting does while it changes. Gets the id of the open section. */
  preview?: (section: string | null) => ReactNode
  /** Leaves the settings. */
  onClose?: () => void
  title?: string
  autoFocus?: boolean
}

/**
 * Settings in two steps: the sections, then their values, beside a preview. Everything works with
 * up, down, left, right, confirm and back, so it is the same with keys, a mouse and a gamepad.
 */
export function GameSettings({
  sections,
  values,
  onChange,
  defaults,
  preview,
  onClose,
  title = 'Settings',
  autoFocus,
  className,
  ...props
}: GameSettingsProps) {
  const [open, setOpen] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const from = useRef(-1)
  const section = sections.find((s) => s.id === open)

  // Going back lands on the section you came from.
  useEffect(() => {
    if (open !== null || from.current < 0) return
    root.current
      ?.querySelectorAll<HTMLElement>('[data-slot=game-menu] li > *')
      [from.current]?.focus({ preventScroll: true })
  }, [open])

  const leave = () => {
    from.current = sections.findIndex((s) => s.id === open)
    setOpen(null)
  }

  const items: GameMenuItem[] = section
    ? [
        ...section.settings.map((s): GameMenuItem => {
          const { label, hint } = s
          const value = values[s.id] ?? defaults[s.id]
          if (s.kind === 'range') {
            const { min, max, step } = s
            const set = (v: number) => onChange(s.id, v)
            return { kind: 'range', label, hint, min, max, step, value: Number(value), onChange: set }
          }
          if (s.kind === 'choice')
            return {
              kind: 'choice',
              label,
              hint,
              options: s.options,
              value: String(value),
              onChange: (v) => onChange(s.id, v),
            }
          return {
            kind: 'choice',
            label,
            hint,
            options: ['Off', 'On'],
            value: value ? 'On' : 'Off',
            onChange: (v) => onChange(s.id, v === 'On'),
          }
        }),
        {
          label: 'Reset these',
          // Never disabled: a line that goes dead under the focus takes the keys with it.
          hint: section.settings.every((s) => (values[s.id] ?? defaults[s.id]) === defaults[s.id])
            ? 'All of these are as the game came.'
            : 'Puts the lines above back to how the game came.',
          onSelect: () => {
            for (const s of section.settings) onChange(s.id, defaults[s.id] as SettingValue)
          },
        },
        { label: 'Back', hint: 'Changes are kept.', onSelect: leave },
      ]
    : [
        ...sections.map(
          (s): GameMenuItem => ({
            label: s.label,
            hint: s.hint,
            onSelect: () => setOpen(s.id),
          }),
        ),
        ...(onClose ? [{ label: 'Back', hint: 'Changes are kept.', onSelect: onClose }] : []),
      ]

  return (
    <div
      ref={root}
      data-slot="game-settings"
      className={cn(
        'grid w-full gap-x-16 gap-y-8 text-foreground',
        preview && 'lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:items-start',
        className,
      )}
      {...props}
    >
      {preview && <div className="min-w-0 lg:order-last">{preview(open)}</div>}
      <GameMenu
        key={open ?? 'sections'}
        title={section?.label ?? title}
        label={section ? `${title}, ${section.label}` : title}
        items={items}
        onClose={section ? leave : onClose}
        autoFocus={section ? true : autoFocus}
      />
    </div>
  )
}
