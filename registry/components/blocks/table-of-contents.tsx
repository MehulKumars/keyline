'use client'

import { CaretDownIcon } from '@phosphor-icons/react'
import { type ComponentProps, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/cn'

export interface TocItem {
  /** The id of the heading it jumps to. */
  id: string
  label: string
  /** 3 is indented under the 2 before it. */
  level?: 2 | 3
}

/** The heading the reader is under: the last one that has passed the top quarter of the window. */
function useReading(items: TocItem[]) {
  const [active, setActive] = useState(items[0]?.id)
  useEffect(() => {
    let frame = 0
    const look = () => {
      frame = 0
      const line = window.innerHeight / 4
      const { scrollHeight, clientHeight, scrollTop } = document.documentElement
      const atEnd = scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 2
      const passed = items.filter((item) => {
        const heading = document.getElementById(item.id)
        return heading && heading.getBoundingClientRect().top <= line
      })
      setActive((atEnd ? items : passed).at(-1)?.id ?? items[0]?.id)
    }
    const ask = () => {
      frame ||= requestAnimationFrame(look)
    }
    ask()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [items])
  return active
}

export interface TableOfContentsProps extends Omit<ComponentProps<'nav'>, 'title'> {
  items: TocItem[]
  title?: string
  /** `auto` is a list on wide screens and a menu bar under `lg`. */
  as?: 'auto' | 'list' | 'menu'
}

/**
 * Marks the section being read. Place it in a side column with `lg:sticky lg:top-20 lg:self-start`.
 * On phones it is a bar that sticks to the top and opens as a menu.
 */
export function TableOfContents({
  items,
  title = 'On this page',
  as = 'auto',
  className,
  ...props
}: TableOfContentsProps) {
  const active = useReading(items)
  const current = items.find((i) => i.id === active)
  if (!items.length) return null
  return (
    <nav
      data-slot="table-of-contents"
      aria-label={title}
      className={cn(
        as === 'auto' && 'max-lg:sticky max-lg:top-0 max-lg:z-10',
        as === 'menu' && 'sticky top-0 z-10',
        className,
      )}
      {...props}
    >
      {as !== 'menu' && (
        <div className={cn('text-sm', as === 'auto' && 'max-lg:hidden')}>
          <p className="font-medium">{title}</p>
          <ol className="mt-3 border-l">
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={item.id === active ? 'location' : undefined}
                  className={cn(
                    '-ml-px block border-transparent border-l-2 py-1.5 text-muted-foreground transition-colors duration-quick hover:text-foreground',
                    'aria-[current=location]:border-active aria-[current=location]:text-foreground',
                    item.level === 3 ? 'pl-7' : 'pl-3.5',
                  )}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
      {as !== 'list' && (
        <div className={cn('border-b bg-background', as === 'auto' && 'lg:hidden')}>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="lg" />}
              className="w-full justify-between rounded-none px-0 text-left has-[>svg:last-child]:pr-1 font-normal text-sm hover:bg-transparent active:scale-100"
            >
              <span className="min-w-0 truncate">
                <span className="text-muted-foreground">{title}: </span>
                <span className="font-medium">{current?.label}</span>
              </span>
              <CaretDownIcon weight="bold" className="text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-(--anchor-width) max-w-none">
              {items.map((item) => (
                <DropdownMenuItem
                  key={item.id}
                  render={<a href={`#${item.id}`} />}
                  className={cn(
                    item.level === 3 && 'pl-6',
                    item.id === active && 'font-medium text-brand-text',
                  )}
                >
                  {item.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </nav>
  )
}
