'use client'

import {
  AndroidLogoIcon,
  AppleLogoIcon,
  AppStoreLogoIcon,
  DownloadSimpleIcon,
  GameControllerIcon,
  GooglePlayLogoIcon,
  type Icon,
  LinuxLogoIcon,
  PlayIcon,
  SteamLogoIcon,
  WindowsLogoIcon,
} from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { buttonVariants } from '@/lib/button-variants'
import { cn } from '@/lib/cn'

const ICONS = {
  steam: SteamLogoIcon,
  windows: WindowsLogoIcon,
  linux: LinuxLogoIcon,
  mac: AppleLogoIcon,
  android: AndroidLogoIcon,
  'google-play': GooglePlayLogoIcon,
  'app-store': AppStoreLogoIcon,
  console: GameControllerIcon,
  download: DownloadSimpleIcon,
  trailer: PlayIcon,
} satisfies Record<string, Icon>

export interface PlatformLink {
  /** What the press does: "Wishlist on Steam", "Play the demo". */
  label: string
  href: string
  icon: keyof typeof ICONS
  /** What it runs on, or a price. */
  note?: string
}

export interface PlatformLinksProps extends ComponentProps<'ul'> {
  links: PlatformLink[]
  /** `row` for a hero, `list` with a note on each line for the end of a page. */
  layout?: 'row' | 'list'
}

/** Where to get it. The first one is the one you want people to use. */
export function PlatformLinks({ links, layout = 'row', className, ...props }: PlatformLinksProps) {
  if (layout === 'list')
    return (
      <ul data-slot="platform-links" className={cn('divide-y border-y', className)} {...props}>
        {links.map((l) => {
          const Mark = ICONS[l.icon]
          return (
            <li key={l.href}>
              <a
                href={l.href}
                className="group flex min-h-16 flex-wrap items-center gap-x-4 rounded-sm py-3 transition-colors duration-quick hover:bg-muted"
              >
                <Mark aria-hidden className="size-6 shrink-0" />
                <span className="font-semibold text-lg decoration-brand-line underline-offset-4 group-hover:underline">
                  {l.label}
                </span>
                {l.note && (
                  <span className="text-muted-foreground max-sm:w-full max-sm:pl-10 sm:ml-auto">
                    {l.note}
                  </span>
                )}
              </a>
            </li>
          )
        })}
      </ul>
    )
  return (
    <ul data-slot="platform-links" className={cn('flex flex-wrap gap-2.5', className)} {...props}>
      {links.map((l, i) => {
        const Mark = ICONS[l.icon]
        return (
          <li key={l.href}>
            <a
              href={l.href}
              title={l.note}
              className={buttonVariants({ size: 'lg', variant: i ? 'secondary' : 'primary' })}
            >
              <Mark aria-hidden weight="fill" />
              {l.label}
            </a>
          </li>
        )
      })}
    </ul>
  )
}
