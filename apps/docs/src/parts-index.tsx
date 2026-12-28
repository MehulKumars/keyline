import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { cn } from '@/lib/cn'
import { kindTitle, type PartLine, parts, search, shelves } from './lib/catalog'

function PartLink({ part, first, aside }: { part: PartLine; first?: boolean; aside?: string }) {
  return (
    <NavLink
      to={`/parts/${part.name}`}
      data-part-link
      className={({ isActive }) =>
        cn(
          'flex min-h-8 items-center justify-between gap-3 rounded-sm px-2 text-sm pointer-coarse:min-h-11',
          isActive
            ? 'bg-brand-soft font-medium text-brand-text'
            : 'text-muted-foreground hover:bg-accent hover:text-foreground',
          first && !isActive && 'bg-accent text-foreground',
        )
      }
    >
      <span className="truncate">{part.title}</span>
      {aside && <span className="shrink-0 font-normal text-muted-foreground text-xs">{aside}</span>}
    </NavLink>
  )
}

/** What was searched last, so the column still shows it after opening one of the results. */
let remembered = ''

interface PartsIndexProps {
  className?: string
  hotkey?: boolean
  /** Pass both when something beside the list follows the same search. */
  query?: string
  onQuery?: (query: string) => void
  /** What to show while nothing is searched, instead of the name of every part. */
  children?: ReactNode
}

/** The list of every part. `/` jumps to the filter, arrows walk the list, Enter opens the first match. */
export function PartsIndex({ className, hotkey, query: given, onQuery, children }: PartsIndexProps) {
  const [own, setOwn] = useState(hotkey ? remembered : '')
  const query = given ?? own
  const setQuery = onQuery ?? setOwn
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const go = useNavigate()
  const found = useMemo(() => (query.trim() ? search(query) : null), [query])

  useEffect(() => {
    if (!hotkey) return
    const listen = (e: globalThis.KeyboardEvent) => {
      const at = e.target as HTMLElement
      if (e.key !== '/' || e.metaKey || e.ctrlKey || at.closest('input, textarea, [contenteditable]')) return
      e.preventDefault()
      input.current?.focus()
      input.current?.select()
    }
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [hotkey])

  useEffect(() => {
    if (hotkey) remembered = query
  }, [hotkey, query])

  // Opening a page deep in the list should show where you are.
  useEffect(() => {
    const list = box.current?.querySelector('[data-list]')
    const here = list?.querySelector<HTMLElement>('[aria-current=page]')
    if (list && here) list.scrollTop = here.offsetTop - list.clientHeight / 2
  }, [])

  const walk = (e: KeyboardEvent) => {
    const links = [...(box.current?.querySelectorAll<HTMLElement>('[data-part-link]') ?? [])]
    const at = links.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown') links[Math.min(at + 1, links.length - 1)]?.focus()
    else if (e.key === 'ArrowUp') (at <= 0 ? input.current : links[at - 1])?.focus()
    else if (e.key === 'Escape' && query) setQuery('')
    else if (e.key === 'Enter' && at < 0 && found?.[0]) go(`/parts/${found[0].name}`)
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: arrow keys are a shortcut on top of real links
    <div ref={box} onKeyDown={walk} className={cn('flex flex-col', className)}>
      <div className="shrink-0 px-3 pt-4 pb-3">
        <InputGroup>
          <InputGroupAddon>
            <MagnifyingGlassIcon />
          </InputGroupAddon>
          <InputGroupInput
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Find in ${parts.length} parts`}
            aria-label="Find a part"
            autoComplete="off"
            spellCheck={false}
          />
          {hotkey && !query && (
            <InputGroupAddon>
              <Kbd>/</Kbd>
            </InputGroupAddon>
          )}
        </InputGroup>
      </div>
      <nav
        data-list
        aria-label="Parts"
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-10"
      >
        {found ? (
          found.length ? (
            found.map((p, i) => (
              <PartLink
                key={p.name}
                part={p}
                first={i === 0}
                aside={p.kind === 'ui' ? p.group : kindTitle(p.kind)}
              />
            ))
          ) : (
            <p className="px-2 py-3 text-muted-foreground text-sm">
              Nothing called “{query}”. Try what it does, such as “choose a date”.
            </p>
          )
        ) : (
          (children ??
          shelves.map((shelf) => (
            <section key={shelf.kind} className="mt-6 first:mt-1">
              <h2 className="flex items-baseline justify-between px-2 pb-1 font-semibold text-sm">
                {shelf.title}
                <span className="font-normal text-muted-foreground text-xs tabular-nums">{shelf.count}</span>
              </h2>
              {shelf.groups.map(({ group, parts }) => (
                <div key={group} className="mt-2">
                  {shelf.groups.length > 1 && group !== shelf.title && (
                    <h3 className="px-2 py-1 text-muted-foreground text-xs">{group}</h3>
                  )}
                  {parts.map((p) => (
                    <PartLink key={p.name} part={p} />
                  ))}
                </div>
              ))}
            </section>
          )))
        )}
      </nav>
    </div>
  )
}

/** The fixed column beside the parts pages on wide screens. */
export function PartsColumn(props: Pick<PartsIndexProps, 'query' | 'onQuery' | 'children'>) {
  return (
    <aside className="sticky top-14 hidden h-[calc(100dvh-var(--spacing)*14)] border-r lg:block">
      <PartsIndex hotkey className="h-full" {...props} />
    </aside>
  )
}
