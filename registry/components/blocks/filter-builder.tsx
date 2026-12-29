'use client'

import { FunnelSimpleIcon, XIcon } from '@phosphor-icons/react'
import { type ReactElement, type ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Picker, type PickerOption } from '@/components/ui/picker'
import { cn } from '@/lib/cn'

export interface FilterField {
  id: string
  /** "Status", "Label". It starts the sentence that the chip makes. */
  label: string
  icon?: ReactNode
  options: PickerOption[]
}

/** One condition. All conditions together must be true, and inside one any value will do. */
export interface FilterRule {
  field: string
  not?: boolean
  values: string[]
}

export interface FilterBuilderProps {
  fields: FilterField[]
  value: FilterRule[]
  onValueChange: (rules: FilterRule[]) => void
  /** Another button to open the list of fields with. */
  trigger?: ReactElement
  /** Opens the list of fields, for a page that has a key for it. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** After the chips, such as "Save view". Only there while something is filtered. */
  actions?: ReactNode
  className?: string
}

/** Whether something passes every rule. `read` gives its value or values for a field. */
export function passes(rules: FilterRule[], read: (field: string) => string | string[] | null | undefined) {
  return rules.every((rule) => {
    if (!rule.values.length) return true
    const has = read(rule.field)
    const list = Array.isArray(has) ? has : [has ?? '']
    const hit = list.length ? list.some((v) => rule.values.includes(v)) : rule.values.includes('')
    return rule.not ? !hit : hit
  })
}

/** One piece of the chip. It fills its part to the edge, so the chip reads as one thing. */
const part = 'rounded-none px-2 font-normal -outline-offset-2 active:scale-100'

/**
 * Conditions as sentences that can be changed in place: "Status is any of Todo, Doing".
 * Pick a field, then its values. For a search box with two or three fixed menus use Filter bar.
 */
export function FilterBuilder({
  fields,
  value,
  onValueChange,
  trigger,
  open,
  onOpenChange,
  actions,
  className,
}: FilterBuilderProps) {
  /** The chip whose values are being picked. A field without a rule is one that was just chosen. */
  const [editing, setEditing] = useState<string | null>(null)
  const pending = editing && !value.some((r) => r.field === editing) ? editing : null
  const rules = pending ? [...value, { field: pending, values: [] }] : value

  const change = (field: string, next: Partial<FilterRule>) => {
    const old = value.find((r) => r.field === field)
    const rule = { field, values: [], ...old, ...next }
    if (!rule.values.length) return onValueChange(value.filter((r) => r.field !== field))
    onValueChange(old ? value.map((r) => (r.field === field ? rule : r)) : [...value, rule])
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form fields
    <div
      role="group"
      aria-label="Filters"
      data-slot="filter-builder"
      className={cn('flex min-w-0 flex-wrap items-center gap-1.5 text-sm', className)}
    >
      {rules.map((rule) => {
        const field = fields.find((f) => f.id === rule.field)
        if (!field) return null
        const chosen = field.options.filter((o) => rule.values.includes(o.value))
        const many = rule.values.length > 1
        const verb = rule.not ? (many ? 'is none of' : 'is not') : many ? 'is any of' : 'is'
        const what =
          chosen.length > 2 ? `${chosen.length} values` : chosen.map((o) => o.label).join(', ') || 'choose'
        return (
          <div
            key={rule.field}
            data-slot="filter-rule"
            className="flex max-w-full items-stretch divide-x divide-border overflow-hidden rounded-sm border bg-card"
          >
            <span className="flex items-center gap-1.5 px-2 text-muted-foreground [&_svg]:size-3.5">
              {field.icon}
              {field.label}
            </span>
            <Button
              variant="ghost"
              size="sm"
              className={cn(part, 'text-muted-foreground')}
              aria-label={`${field.label} ${verb}. ${rule.not ? 'Include' : 'Leave out'} these instead`}
              onClick={() => change(rule.field, { not: !rule.not })}
            >
              {verb}
            </Button>
            <Picker
              multiple
              items={field.options}
              value={rule.values}
              onValueChange={(values) => change(rule.field, { values })}
              open={editing === rule.field}
              onOpenChange={(next) => setEditing(next ? rule.field : null)}
              placeholder={field.label}
              trigger={
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`${field.label}: ${what}`}
                  className={cn(part, 'min-w-0 shrink')}
                >
                  {chosen.length === 1 && chosen[0]?.icon}
                  <span className="truncate">{what}</span>
                </Button>
              }
            />
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Remove the filter on ${field.label}`}
              onClick={() => {
                setEditing(null)
                onValueChange(value.filter((r) => r.field !== rule.field))
              }}
              className={cn(part, 'px-1.5 text-muted-foreground')}
            >
              <XIcon />
            </Button>
          </div>
        )
      })}
      <Picker
        items={fields.map(({ id, label, icon, options }) => ({
          value: id,
          label,
          icon,
          // Typing a value finds its field too.
          keywords: options.map((o) => o.label),
        }))}
        value={null}
        onValueChange={(id) => setEditing(id)}
        open={open}
        onOpenChange={onOpenChange}
        placeholder="Filter by"
        trigger={
          trigger ?? (
            <Button variant="ghost" size="sm" aria-label="Add a filter" className="text-muted-foreground">
              <FunnelSimpleIcon />
              {value.length === 0 && 'Filter'}
            </Button>
          )
        }
      />
      {value.length > 0 && (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={() => onValueChange([])}
          >
            Clear
          </Button>
          {actions}
        </>
      )}
    </div>
  )
}
