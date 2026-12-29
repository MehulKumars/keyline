'use client'

import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { SiteHeader } from '@/components/blocks/site-header'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Link } from '@/components/ui/link'

/** Replace with your own. `words` are what people type when they do not know your name for it. */
const content = {
  name: 'Kiln Queue',
  links: [
    { label: 'Pricing', href: '/pricing' },
    { label: 'Help', href: '/help', current: true },
    { label: 'About', href: '/about' },
  ],
  title: 'What are you stuck on?',
  asked: [
    {
      question: 'My booking disappeared',
      answer: 'The studio moved the firing. Your shelf moved with it: open Calendar and look for your name.',
      href: '/help/moved-firing',
    },
    {
      question: 'I was billed for a pot that broke',
      answer:
        'Billing counts shelves, not pots. Your studio can still take it off: ask from the bill itself.',
      href: '/help/dispute-a-bill',
    },
    {
      question: 'The alert never came',
      answer: 'Nearly always the sensor lost the wifi. The kiln page shows when it was last heard from.',
      href: '/help/no-alert',
    },
  ],
  topics: [
    {
      name: 'Booking a shelf',
      pages: [
        { title: 'Take a shelf', href: '/help/take-a-shelf', words: 'book reserve space' },
        { title: 'Share a shelf with someone', href: '/help/share-a-shelf', words: 'half split' },
        { title: 'Cancel, and until when', href: '/help/cancel', words: 'remove delete refund' },
        { title: 'Why my booking moved', href: '/help/moved-firing', words: 'gone disappeared missing' },
      ],
    },
    {
      name: 'Running a kiln',
      pages: [
        { title: 'Add a kiln', href: '/help/add-a-kiln', words: 'new second' },
        { title: 'Plan a firing', href: '/help/plan-a-firing', words: 'schedule bisque glaze cone' },
        { title: 'Connect a temperature sensor', href: '/help/sensor', words: 'probe wifi thermocouple' },
        { title: 'When an alert does not come', href: '/help/no-alert', words: 'notification message late' },
        { title: 'Export the firing log', href: '/help/export', words: 'spreadsheet csv download' },
      ],
    },
    {
      name: 'Money',
      pages: [
        { title: 'Bill members per firing', href: '/help/bill-members', words: 'invoice charge price kilo' },
        { title: 'Ask about a bill', href: '/help/dispute-a-bill', words: 'wrong broken refund' },
        { title: 'Change or stop your plan', href: '/help/plan', words: 'cancel subscription upgrade' },
      ],
    },
    {
      name: 'People',
      pages: [
        { title: 'Invite members', href: '/help/invite', words: 'add email join' },
        { title: 'Let someone else run the kiln', href: '/help/roles', words: 'admin permission rights' },
        { title: 'When a member leaves', href: '/help/leaving', words: 'remove delete account' },
      ],
    },
  ],
}

export function HelpPage({ search = '' }: { search?: string }) {
  const [query, setQuery] = useState(search)
  const words = query.trim().toLowerCase()
  const found = useMemo(() => {
    const parts = words.split(/\s+/).filter(Boolean)
    if (!parts.length) return []
    return content.topics.flatMap((t) =>
      t.pages
        .filter((p) => {
          const text = `${p.title} ${p.words} ${t.name}`.toLowerCase()
          return parts.every((w) => text.includes(w))
        })
        .map((p) => ({ ...p, topic: t.name })),
    )
  }, [words])

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteHeader
        logo={<span className="font-semibold text-lg">{content.name}</span>}
        homeLabel={`${content.name}, front page`}
        links={content.links}
      />
      <main className="mx-auto w-full max-w-[var(--page-width,72rem)] px-4 pt-12 pb-24 sm:px-6 sm:pt-20">
        {/* biome-ignore lint/a11y/useSemanticElements: the search element is still unknown to test browsers */}
        <form role="search" onSubmit={(e) => e.preventDefault()}>
          <h1 className="type-display text-4xl sm:text-5xl">
            <label htmlFor="help-search">{content.title}</label>
          </h1>
          <InputGroup className="mt-6 h-14 max-w-3xl text-lg">
            <InputGroupAddon className="[&_svg]:size-5">
              <MagnifyingGlassIcon weight="bold" />
            </InputGroupAddon>
            <InputGroupInput
              id="help-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try “cancel” or “sensor”"
              autoComplete="off"
              className="text-lg"
            />
          </InputGroup>
          <p role="status" className="sr-only">
            {words && `${found.length} ${found.length === 1 ? 'page' : 'pages'} found`}
          </p>
        </form>

        {words ? (
          <section aria-label="Results" className="mt-6 max-w-3xl">
            {found.length > 0 ? (
              <ul>
                {found.map((p) => (
                  <li key={p.href} className="border-b">
                    <a
                      href={p.href}
                      className="flex items-baseline justify-between gap-6 rounded-sm py-3.5 transition-colors duration-quick hover:text-brand-text"
                    >
                      <span className="font-medium">{p.title}</span>
                      <span className="shrink-0 text-muted-foreground text-sm">{p.topic}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="max-w-[52ch] text-lg">
                Nothing here about “{query.trim()}”. Try one plain word, or{' '}
                <Link href="/contact">write to us</Link> and a person will answer.
              </p>
            )}
          </section>
        ) : (
          <>
            <section className="mt-14 max-w-3xl">
              <h2 className="font-semibold text-xl">Asked most often</h2>
              <ul className="mt-3 border-t">
                {content.asked.map((a) => (
                  <li key={a.href} className="border-b py-5">
                    <h3 className="font-semibold text-lg">{a.question}</h3>
                    <p className="mt-1 max-w-[60ch] text-muted-foreground">
                      {a.answer}{' '}
                      <Link href={a.href}>
                        Read the steps<span className="sr-only">: {a.question}</span>
                      </Link>
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-20">
              <h2 className="font-semibold text-xl">All topics</h2>
              <div className="mt-6 gap-x-10 sm:columns-2 lg:columns-4">
                {content.topics.map((t) => (
                  <div key={t.name} className="mb-10 break-inside-avoid">
                    <h3 className="font-semibold">{t.name}</h3>
                    <ul className="mt-2">
                      {t.pages.map((p) => (
                        <li key={p.href}>
                          <Link
                            href={p.href}
                            variant="quiet"
                            className="inline-block py-1.5 pointer-coarse:py-2.5"
                          >
                            {p.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
            <p className="mt-6 border-t pt-6 text-muted-foreground">
              Not here? <Link href="/contact">Write to us</Link>. Is something down?{' '}
              <Link href="/status">Look at the status page</Link>.
            </p>
          </>
        )}
      </main>
    </div>
  )
}
