'use client'

import { type ComponentProps, useEffect, useState } from 'react'
import { CopyButton } from '@/components/ui/copy-button'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs'
import { cn } from '@/lib/cn'

export interface InstallCommandProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Name of a package. Writes the four usual commands. */
  package?: string
  /** Installs it as a development dependency. */
  dev?: boolean
  /** Your own commands by tab name, for other tools or systems. Used instead of `package`. */
  commands?: Record<string, string>
  /** Blocks with the same name share the choice, on this page and on the next visit. */
  storageKey?: string
}

const SAID = 'install-command'

const forPackage = (name: string, dev: boolean) => ({
  npm: `npm install ${dev ? '-D ' : ''}${name}`,
  pnpm: `pnpm add ${dev ? '-D ' : ''}${name}`,
  yarn: `yarn add ${dev ? '-D ' : ''}${name}`,
  bun: `bun add ${dev ? '-d ' : ''}${name}`,
})

/** One command, written for the tool the person uses. The choice is kept for every other command. */
export function InstallCommand({
  package: name,
  dev = false,
  commands,
  storageKey = 'package-manager',
  className,
  ...props
}: InstallCommandProps) {
  const all: Record<string, string> = commands ?? (name ? forPackage(name, dev) : {})
  const names = Object.keys(all)
  const [picked, setPicked] = useState(names[0] ?? '')
  const tab = all[picked] === undefined ? (names[0] ?? '') : picked

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) setPicked(saved)
    } catch {
      // Private windows can refuse. The first tab stays.
    }
    function hear(event: Event) {
      const said = (event as CustomEvent<{ key: string; tab: string }>).detail
      if (said.key === storageKey) setPicked(said.tab)
    }
    window.addEventListener(SAID, hear)
    return () => window.removeEventListener(SAID, hear)
  }, [storageKey])

  function pick(next: string) {
    setPicked(next)
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      // Still changes the other commands on this page.
    }
    window.dispatchEvent(new CustomEvent(SAID, { detail: { key: storageKey, tab: next } }))
  }

  const line = all[tab] ?? ''
  const command = (text: string) => (
    <pre
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
      tabIndex={0}
      className="no-scrollbar overflow-x-auto px-4 py-3.5 font-mono text-sm -outline-offset-2"
    >
      <code>{text}</code>
    </pre>
  )

  if (names.length < 2) {
    return (
      <div
        data-slot="install-command"
        className={cn(
          'flex w-full min-w-0 items-center rounded-lg border border-border bg-sunken pr-1.5',
          className,
        )}
        {...props}
      >
        <div className="min-w-0 flex-1">{command(line)}</div>
        <CopyButton value={line} label="Copy the command" />
      </div>
    )
  }

  return (
    <div
      data-slot="install-command"
      className={cn('w-full min-w-0 overflow-hidden rounded-lg border border-border bg-sunken', className)}
      {...props}
    >
      <Tabs value={tab} onValueChange={(next) => pick(String(next))} className="grid-cols-1 gap-0">
        <div className="flex items-center border-border border-b pr-1.5">
          <TabsList aria-label="Install with" className="min-w-0 flex-1 pl-1 shadow-none">
            {names.map((each) => (
              <TabsTab key={each} value={each}>
                {each}
              </TabsTab>
            ))}
          </TabsList>
          <CopyButton value={line} label={`Copy the ${tab} command`} />
        </div>
        {names.map((each) => (
          <TabsPanel key={each} value={each}>
            {command(all[each] ?? '')}
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  )
}
