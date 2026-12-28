import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { themes } from '@tokens/themes'
import { setLook, useLook } from './lib/theme'

/** A paint chip for each theme. Pressing one changes the whole page to that theme. */
export function ThemeRow() {
  const { theme } = useLook()
  return (
    <ToggleGroup
      aria-label="Theme"
      value={[theme]}
      onValueChange={([next]) => next && setLook({ theme: next })}
      className="grid grid-cols-5 gap-x-2 gap-y-3 sm:gap-x-3 lg:grid-cols-10"
    >
      {themes.map((t) => (
        <Toggle
          key={t.id}
          value={t.id}
          data-line
          className="group grid min-w-0 gap-2 rounded-md text-left text-muted-foreground text-sm hover:text-foreground data-pressed:font-medium data-pressed:text-foreground"
        >
          {/* The height is the page's, so the names stand on one line whatever the themes say. */}
          <span className="pressable block h-9">
            <span
              data-theme={t.id}
              className="flex size-full overflow-hidden rounded-md bg-background shadow-[inset_0_0_0_1px_var(--border-strong)]"
            >
              <span className="flex-3" />
              <span className="flex-2 bg-foreground" />
              <span className="flex-2 bg-brand" />
            </span>
          </span>
          <span className="flex min-w-0 items-center gap-2 max-sm:text-xs">
            {t.title}
            <span className="size-1.5 shrink-0 rounded-full bg-brand opacity-0 max-sm:hidden group-data-pressed:opacity-100" />
          </span>
        </Toggle>
      ))}
    </ToggleGroup>
  )
}
