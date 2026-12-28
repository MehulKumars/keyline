import { Menu } from '@base-ui/react/menu'
import { CaretDownIcon, CheckIcon } from '@phosphor-icons/react'
import { themes } from '@tokens/themes'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { setLook, useThemeSpec } from './lib/theme'

/** A paint chip: the page, the text and the brand colour of a theme, in the current mode. */
export function ThemeChip({ theme, className }: { theme: string; className?: string }) {
  return (
    // The size comes from the page and the colours and corners from the theme, so chips line up.
    <span aria-hidden="true" className={cn('inline-flex h-5 w-8 shrink-0', className)}>
      <span
        data-theme={theme}
        className="grid size-full grid-cols-[2fr_1fr_1fr] overflow-hidden rounded-sm bg-background shadow-[0_0_0_1px_var(--border-strong)]"
      >
        <span className="bg-background" />
        <span className="bg-foreground" />
        <span className="bg-brand" />
      </span>
    </span>
  )
}

export function ThemeMenu() {
  const spec = useThemeSpec()
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger render={<Button variant="ghost" aria-label={`Theme: ${spec.title}`} />}>
        <ThemeChip theme={spec.id} />
        <span className="max-sm:hidden">{spec.title}</span>
        <CaretDownIcon weight="bold" className="size-3! text-muted-foreground" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={6} className="z-50">
          <Menu.Popup className="w-60 origin-(--transform-origin) rounded-lg bg-popover p-1 text-popover-foreground shadow-md outline-none transition-[opacity,scale] duration-base ease-out data-ending-style:scale-[0.97] data-starting-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:duration-press">
            <Menu.RadioGroup value={spec.id} onValueChange={(theme: string) => setLook({ theme })}>
              {themes.map((t) => (
                <Menu.RadioItem
                  key={t.id}
                  value={t.id}
                  closeOnClick={false}
                  className="flex min-h-control-md cursor-default select-none items-center gap-3 rounded-inner-1 px-2 text-sm outline-none [--outer-radius:var(--radius-lg)] data-highlighted:bg-accent"
                >
                  <ThemeChip theme={t.id} />
                  {t.title}
                  <Menu.RadioItemIndicator className="ml-auto">
                    <CheckIcon weight="bold" className="size-3.5" />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
