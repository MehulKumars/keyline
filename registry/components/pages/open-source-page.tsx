'use client'

import { type ReactNode, useState } from 'react'
import { CodeBlock } from '@/components/ui/code-block'
import { CopyButton } from '@/components/ui/copy-button'
import { Link } from '@/components/ui/link'
import { Textarea } from '@/components/ui/textarea'

/** Replace with your own project. The working example is LiveProof below. */
const content = {
  name: 'Blot',
  nav: [
    { label: 'Docs', href: '#docs' },
    { label: 'Releases', href: '#releases' },
    { label: 'Source code', href: '#source' },
  ],
  headline: 'Share the log, not the password in it',
  line: 'Blot reads a log file and covers keys, addresses and names before you paste it anywhere. It runs on your machine and sends nothing.',
  install: 'npm install --global @example/blot',
  sample: `14:02:11 POST /login user=mira.olsen@example.com 200
14:02:12 db connect postgres://app:hunter2@10.0.4.17/prod
14:02:15 GET /cart token=tk-9fK2xQ71bLmZ 500
14:02:15 retry in 3s, trace 7be1-44d0`,
  covers: [
    {
      what: 'Keys and tokens',
      how: 'Anything after token=, key=, secret= or Bearer, and the shapes of common providers',
    },
    {
      what: 'Passwords in addresses',
      how: 'postgres://app:…@host keeps the user and the database, so the line still makes sense',
    },
    { what: 'People', how: 'Email addresses, and any names you list in .blot' },
    {
      what: 'Machines',
      how: 'Private and public IP addresses. The same address gets the same letter all the way through',
    },
  ],
  docs: [
    { label: 'Cover your own words', href: '#docs-words', text: 'A list of names and patterns in one file' },
    { label: 'Use it in a pipe', href: '#docs-pipe', text: 'tail, grep, your clipboard' },
    { label: 'Stop a commit', href: '#docs-hook', text: 'Refuse files that still have something to hide' },
  ],
  footer: 'MIT licence. Made by one person on Sundays, so answers can take a week.',
}

interface Rule {
  find: RegExp
  as: string
}
const RULES: Rule[] = [
  { find: /(?<=:\/\/[^:\s/]+:)[^@\s]+(?=@)/g, as: 'password' },
  { find: /(?<=\b(?:token|key|secret|password)=)\S+/gi, as: 'key' },
  { find: /[\w.+-]+@[\w-]+\.[\w.]+/g, as: 'email' },
  { find: /\b\d{1,3}(?:\.\d{1,3}){3}\b/g, as: 'address' },
]

/** The real thing, small: the same input always gives the same letter. */
function blot(text: string): { text: string; as?: string }[] {
  const hits: { from: number; to: number; as: string }[] = []
  for (const { find, as } of RULES)
    for (const m of text.matchAll(find)) {
      const from = m.index
      const to = from + m[0].length
      if (!hits.some((h) => from < h.to && to > h.from)) hits.push({ from, to, as })
    }
  hits.sort((a, b) => a.from - b.from)
  const names = new Map<string, string>()
  const out: { text: string; as?: string }[] = []
  let at = 0
  for (const h of hits) {
    const word = text.slice(h.from, h.to)
    const letter = names.get(word) ?? String.fromCharCode(65 + (names.size % 26))
    names.set(word, letter)
    out.push({ text: text.slice(at, h.from) }, { text: `${h.as} ${letter}`, as: h.as })
    at = h.to
  }
  out.push({ text: text.slice(at) })
  return out
}

function LiveProof() {
  const [log, setLog] = useState(content.sample)
  const parts = blot(log)
  const covered = parts.filter((p) => p.as).length
  return (
    <div className="panel grid overflow-hidden lg:grid-cols-2">
      <div className="flex min-w-0 flex-col p-5 sm:p-6">
        <label htmlFor="blot-log" className="font-semibold">
          Your log
        </label>
        <p className="text-muted-foreground text-sm">Change it. Nothing leaves this page.</p>
        <Textarea
          id="blot-log"
          value={log}
          onChange={(e) => setLog(e.target.value)}
          spellCheck={false}
          className="mt-4 min-h-52 flex-1 bg-sunken font-mono [font-size-adjust:0.5]"
        />
      </div>
      <div className="flex min-w-0 flex-col border-t bg-foreground p-5 text-background sm:p-6 lg:border-t-0">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-semibold">What you paste</p>
            <p className="text-sm opacity-70" aria-live="polite">
              {covered === 0
                ? 'Nothing to cover'
                : covered === 1
                  ? '1 thing covered'
                  : `${covered} things covered`}
            </p>
          </div>
          <CopyButton
            value={parts.map((p) => (p.as ? `[${p.text}]` : p.text)).join('')}
            label="Copy the covered log"
            className="text-background hover:bg-background/15"
          />
        </div>
        <pre className="wrap-break-word mt-4 min-h-52 flex-1 whitespace-pre-wrap py-2 font-mono text-sm">
          {parts.map((p, i) =>
            p.as ? (
              <span
                key={i}
                className="whitespace-nowrap rounded-xs bg-brand px-1.5 py-0.5 font-medium text-brand-foreground"
              >
                {p.text}
              </span>
            ) : (
              <span key={i}>{p.text}</span>
            ),
          )}
        </pre>
      </div>
    </div>
  )
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <h2 className="type-display text-3xl">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** The front page of a repository: what it does in one line, how to get it, and the thing itself working. */
export function OpenSourcePage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <main>
        <div className="bg-brand text-brand-foreground">
          <header className="mx-auto flex max-w-[var(--page-width,72rem)] flex-wrap items-center justify-between gap-x-8 px-4 py-4 sm:px-6">
            <a href="#top" className="type-display rounded-sm text-2xl">
              {content.name}
            </a>
            <nav aria-label="Main" className="flex gap-5 font-medium text-sm">
              {content.nav.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  className="rounded-sm py-2.5 underline-offset-4 hover:underline"
                >
                  {l.label}
                </a>
              ))}
            </nav>
          </header>
          <div className="mx-auto max-w-[var(--page-width,72rem)] px-4 pt-14 pb-64 sm:px-6 lg:pt-20">
            <h1 className="type-display max-w-[14ch] text-6xl">{content.headline}</h1>
            <p className="mt-6 max-w-[50ch] text-lg">{content.line}</p>
            <div className="mt-8 flex w-fit max-w-full items-center gap-2 rounded-lg bg-foreground py-1.5 pr-1.5 pl-4 text-background">
              <code className="min-w-0 overflow-x-auto whitespace-nowrap font-mono text-sm">
                {content.install}
              </code>
              <CopyButton
                value={content.install}
                label="Copy the install command"
                className="text-background hover:bg-background/15"
              />
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[var(--page-width,72rem)] px-4 pb-20 sm:px-6">
          <section aria-label="Try it" className="-mt-48">
            <LiveProof />
          </section>
          <div className="mt-28 grid gap-24">
            <Part title="What it covers">
              <dl className="divide-y border-y">
                {content.covers.map((c) => (
                  <div key={c.what} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
                    <dt className="font-semibold">{c.what}</dt>
                    <dd className="max-w-[56ch] text-muted-foreground">{c.how}</dd>
                  </div>
                ))}
              </dl>
            </Part>
            <Part title="Two ways to use it">
              <div className="grid gap-4">
                <CodeBlock filename="One file" code={'blot server.log > safe.log'} />
                <CodeBlock filename="Whatever you just copied" code={'pbpaste | blot | pbcopy'} />
              </div>
            </Part>
            <Part title="Read on">
              <ul className="grid gap-5">
                {content.docs.map((d) => (
                  <li key={d.href}>
                    <Link href={d.href} className="font-semibold text-lg">
                      {d.label}
                    </Link>
                    <p className="text-muted-foreground">{d.text}</p>
                  </li>
                ))}
              </ul>
            </Part>
          </div>
        </div>
      </main>
      <footer className="border-t">
        <p className="mx-auto max-w-[var(--page-width,72rem)] px-4 py-8 text-muted-foreground text-sm sm:px-6">
          {content.footer}
        </p>
      </footer>
    </div>
  )
}
