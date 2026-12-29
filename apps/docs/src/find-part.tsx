import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { CommandDialog, type CommandEntry, type CommandSection } from '@/components/ui/command'
import { Kbd } from '@/components/ui/kbd'
import { kindTitle, type PartLine, search } from './lib/catalog'
import { chapters, seen } from './lib/chapters'
import { guides } from './lib/guides'

/** More than this and nobody reads on. Another letter is quicker. */
const MOST = 24

/** Every part, guide and page from anywhere on the site. Opens with / or Ctrl K. */
export function FindPart() {
  const go = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  // The parts pages have a search of their own beside the list, and / belongs to that one.
  const slash = !pathname.startsWith('/parts')

  useEffect(() => {
    if (!slash) return
    const listen = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      if (at.closest('input, textarea, select, [contenteditable], [role=dialog]')) return
      e.preventDefault()
      setOpen(true)
    }
    addEventListener('keydown', listen)
    return () => removeEventListener('keydown', listen)
  }, [slash])

  const groups = useMemo<CommandSection[]>(() => {
    const part = (p: PartLine): CommandEntry => ({
      value: p.name,
      label: p.title,
      hint: p.kind === 'ui' ? p.group : kindTitle(p.kind),
      keywords: [p.name, p.group, p.summary, ...p.keywords],
      onSelect: () => go(`/parts/${p.name}`),
    })
    const places: CommandEntry[] = [
      ...chapters.map((c) => ({
        value: `to ${c.id}`,
        label: c.title,
        hint: `${c.count}`,
        onSelect: () => go(`/parts#${c.more}`),
      })),
      { value: 'to themes', label: 'Themes', onSelect: () => go('/themes') },
      { value: 'to editor', label: 'Theme editor', onSelect: () => go('/editor') },
    ]
    const reading = guides.map((g) => ({
      value: `read ${g.slug}`,
      label: g.title,
      hint: 'Guide',
      onSelect: () => go(`/guides/${g.slug}`),
    }))
    if (!query.trim())
      return [
        { label: 'Go to', items: places },
        { label: 'Read', items: reading },
      ]
    const found = search(query)
      .filter((p) => p.kind !== 'lib')
      .slice(0, MOST)
      .map(part)
    return [
      { label: 'Parts', items: found },
      { label: 'Go to', items: places },
      { label: 'Read', items: reading },
    ].filter((g) => g.items.length > 0)
  }, [query, go])

  return (
    <CommandDialog
      title="Find a part"
      placeholder={`Find in ${seen.length} parts`}
      empty="Nothing by that name. Try what it does, such as “choose a date”."
      hotkey="k"
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setQuery('')
      }}
      onQueryChange={setQuery}
      groups={groups}
      trigger={
        <Button
          variant="outline"
          aria-label="Find a part"
          className="gap-2 font-normal text-muted-foreground max-lg:w-(--control-md) max-lg:border-transparent max-lg:px-0"
        >
          <MagnifyingGlassIcon />
          <span className="max-lg:hidden">Find a part</span>
          {slash && <Kbd className="ml-4 max-lg:hidden">/</Kbd>}
        </Button>
      }
    />
  )
}
