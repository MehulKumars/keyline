import { CaretDownIcon } from '@phosphor-icons/react'
import { themes } from '@tokens/themes'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger render={<Button variant="ghost" aria-label={`Theme: ${spec.title}`} />}>
        <ThemeChip theme={spec.id} />
        <span className="max-sm:hidden">{spec.title}</span>
        <CaretDownIcon weight="bold" className="size-3! text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={spec.id} onValueChange={(theme: string) => setLook({ theme })}>
          {themes.map((t) => (
            <DropdownMenuRadioItem key={t.id} value={t.id} closeOnClick={false}>
              {t.title}
              <ThemeChip theme={t.id} className="ml-auto" />
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
