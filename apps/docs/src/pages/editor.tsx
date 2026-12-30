import {
  ArrowClockwiseIcon,
  ArrowCounterClockwiseIcon,
  CaretDownIcon,
  LinkIcon,
  ShuffleIcon,
} from '@phosphor-icons/react'
import { buildTheme } from '@tokens/build-theme'
import { toHex } from '@tokens/color'
import { designFile } from '@tokens/design-file'
import { baseTokens, figmaTokens, modeTokens, themeCss } from '@tokens/export'
import { readColor } from '@tokens/pairs'
import { themes } from '@tokens/themes'
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Toaster, toast } from '@/components/ui/toast'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useInBrowser } from '@/hooks/use-now'
import { cn } from '@/lib/cn'
import rules from '../../../../DESIGN.md?raw'
import { Contrast } from '../editor/contrast'
import { Controls } from '../editor/controls'
import { useHistory } from '../editor/history'
import { Board, Strip } from '../editor/screens'
import { fromHash, shuffle, slug, starter, toHash, toSource } from '../editor/spec'
import { titleFor } from '../lib/head'
import { useTitle } from '../lib/hooks'
import { useLook } from '../lib/theme'

async function copy(text: string, done: string, next?: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(done, next ? { description: next } : undefined)
  } catch {
    toast.error('The browser did not allow copying', { description: 'Download the file instead.' })
  }
}

function download(name: string, text: string, type = 'application/json') {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  toast(`Saved ${name}`)
}

const json = (v: unknown) => JSON.stringify(v, null, 2)

/** A theme lives in the address, which only the browser knows. Until then there is a page that says what this is. */
export default function EditorPage() {
  useTitle(titleFor.editor)
  if (useInBrowser()) return <Editor />
  return (
    <main id="main" className="min-h-dvh px-4 py-10 sm:px-6">
      <h1 className="type-display text-4xl">Theme editor</h1>
      <p className="mt-3 max-w-[60ch] text-lg text-muted-foreground">
        Make a theme from about twenty decisions and see it on real screens, in light and dark. Take it with
        you as CSS, for Figma or as a DESIGN.md.
      </p>
    </main>
  )
}

function Editor() {
  const { hash } = useLocation()
  const look = useLook()
  const {
    now: spec,
    set,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useHistory(() => fromHash(hash, starter(themes.find((t) => t.id === look.theme) ?? themes[0]!)))
  const [show, setShow] = useState<'both' | 'light' | 'dark'>('both')
  const [tab, setTab] = useState<'settings' | 'preview'>('preview')
  const built = useMemo(() => buildTheme(spec), [spec])
  const settled = useDeferredValue(built)

  // The address always holds the theme, so reloading or sharing the page keeps it.
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        history.replaceState(history.state, '', `#${toHash(spec)}`)
      } catch {
        // Browsers limit how often this may run. The next change writes it again.
      }
    }, 250)
    return () => clearTimeout(timer)
  }, [spec])

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z') return
      if ((e.target as Element).closest('input:not([type=range]), textarea')) return
      e.preventDefault()
      if (e.shiftKey) redo()
      else undo()
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [undo, redo])

  const change = useCallback(
    (next: Partial<typeof spec>, key: string) => set({ ...spec, ...next }, key),
    [set, spec],
  )
  const link = () => `${location.origin}${location.pathname}#${toHash(spec)}`

  return (
    <main id="main" className="lg:grid lg:grid-cols-[21rem_minmax(0,1fr)]">
      <h1 className="sr-only">Theme editor</h1>
      <div className="sticky top-14 z-10 border-b bg-background lg:hidden">
        <ToggleGroup
          aria-label="Show"
          value={[tab]}
          onValueChange={([v]) => v && setTab(v as typeof tab)}
          className="m-2 flex"
        >
          <ToggleGroupItem value="preview">Preview</ToggleGroupItem>
          <ToggleGroupItem value="settings">Settings</ToggleGroupItem>
        </ToggleGroup>
        {tab === 'settings' && <Strip mode={look.mode} shape={built.shape} colors={built[look.mode]} />}
      </div>

      <div
        className={cn(
          'flex-col lg:sticky lg:border-r lg:top-14 lg:flex lg:h-[calc(100dvh-var(--spacing)*14)]',
          tab === 'settings' ? 'flex' : 'hidden',
        )}
      >
        <div className="flex items-center gap-1 border-b p-3">
          <Input
            aria-label="Name of the theme"
            value={spec.title}
            maxLength={40}
            onChange={(e) => change({ title: e.target.value, id: slug(e.target.value) }, 'title')}
            className="mr-1 font-medium"
          />
          <Button variant="ghost" size="icon" aria-label="Undo" disabled={!canUndo} onClick={undo}>
            <ArrowCounterClockwiseIcon />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Redo" disabled={!canRedo} onClick={redo}>
            <ArrowClockwiseIcon />
          </Button>
        </div>
        <Controls
          spec={spec}
          brandShown={toHex(readColor(built.light.brand))}
          change={change}
          className="flex-1 lg:overflow-y-auto lg:overscroll-contain"
        />
      </div>

      <div className={cn('min-w-0 lg:block', tab === 'preview' ? 'block' : 'hidden')}>
        <div className="z-10 flex flex-wrap items-center justify-between gap-2 border-b bg-background p-3 sm:px-5 lg:sticky lg:top-14">
          <ToggleGroup
            aria-label="Modes"
            value={[show]}
            onValueChange={([v]) => v && setShow(v as typeof show)}
            className="max-sm:hidden"
          >
            <ToggleGroupItem value="both">Both</ToggleGroupItem>
            <ToggleGroupItem value="light">Light</ToggleGroupItem>
            <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
          </ToggleGroup>
          <div className="flex flex-1 items-center justify-end gap-2">
            <Button variant="ghost" onClick={() => set(shuffle(spec), `shuffle ${Date.now()}`)}>
              <ShuffleIcon /> Shuffle
            </Button>
            <Button
              variant="ghost"
              onClick={() => copy(link(), 'Link copied')}
              aria-label="Copy a link to this theme"
            >
              <LinkIcon /> <span className="max-sm:hidden">Copy link</span>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button />}>
                Export <CaretDownIcon weight="bold" className="size-3!" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() =>
                    copy(
                      themeCss(spec),
                      'CSS copied',
                      'Paste it into your stylesheet, in place of the theme that is there.',
                    )
                  }
                >
                  Copy the CSS
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => copy(toSource(spec), 'Theme copied')}>
                  Copy it for themes.ts
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => download('DESIGN.md', designFile(spec, rules), 'text/markdown')}
                >
                  Download DESIGN.md for an AI
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    download(
                      `${spec.id}.tokens.json`,
                      json({
                        ...baseTokens(spec),
                        light: modeTokens(spec, 'light'),
                        dark: modeTokens(spec, 'dark'),
                      }),
                    )
                  }
                >
                  Download design tokens
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => download(`${spec.id}.light.tokens.json`, json(figmaTokens(spec, 'light')))}
                >
                  Download for Figma, light
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => download(`${spec.id}.dark.tokens.json`, json(figmaTokens(spec, 'dark')))}
                >
                  Download for Figma, dark
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {show !== 'dark' && <Board mode="light" shape={built.shape} colors={built.light} />}
        {show !== 'light' && <Board mode="dark" shape={built.shape} colors={built.dark} />}
        <Contrast light={settled.light} dark={settled.dark} />
      </div>
      <Toaster />
    </main>
  )
}
