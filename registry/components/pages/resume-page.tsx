'use client'

import { PrinterIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { type Experience, ExperienceList } from '@/components/blocks/experience-list'
import { Button } from '@/components/ui/button'
import { Link } from '@/components/ui/link'

/** Replace with your own. Keep it to what fits on one printed page. */
const content: {
  name: string
  does: string
  contact: { label: string; text: string; href?: string }[]
  summary: string
  work: Experience[]
  projects: { name: string; href: string; text: string }[]
  skills: { name: string; items: string }[]
  study: Experience[]
} = {
  name: 'Noor Haddad',
  does: 'Developer of booking and planning tools',
  contact: [
    { label: 'Email', text: 'noor@example.com', href: 'mailto:noor@example.com' },
    { label: 'Web', text: 'noor.example.com', href: 'https://noor.example.com' },
    { label: 'Code', text: 'github.com/noorh', href: '#github' },
    { label: 'Lives in', text: 'Bergen, works anywhere' },
  ],
  summary:
    'Eight years of front-end and full-stack work, mostly for timetables, calendars and other things people check in a hurry. I like to own a tool from the first visit to the support calls.',
  work: [
    {
      period: '2024 to now',
      role: 'Independent developer',
      place: 'Bergen',
      points: [
        'Built Room Seven, a calendar that nine bands use to share one rehearsal room',
        'Moved a lifeboat station’s duty list from paper to a page that works offline',
      ],
    },
    {
      period: '2021 to 2024',
      role: 'Front-end developer',
      place: 'a timetable company',
      points: [
        'Rebuilt the stop page around one question: do I have to run?',
        'Wrote the sync that keeps departures correct when the phone has no signal',
        'Taught two juniors how the timetable code works',
      ],
    },
    {
      period: '2018 to 2021',
      role: 'Web developer',
      place: 'the city library',
      points: ['Made the catalogue usable by keyboard and screen reader'],
    },
  ],
  projects: [
    { name: 'Storgata 14', href: '#storgata', text: 'Shared costs for people who live together' },
    { name: 'Switchback', href: '#switchback', text: 'Trail runs planned by how much they climb' },
    { name: 'Margin', href: '#margin', text: 'An editor where remarks stay beside the text' },
  ],
  skills: [
    { name: 'Every day', items: 'TypeScript, React, Postgres, Node' },
    { name: 'Often', items: 'Playwright, SQLite, Docker, accessibility testing' },
    { name: 'Languages', items: 'Norwegian, Arabic, English' },
  ],
  study: [{ period: '2015 to 2018', role: 'BSc, computer science', place: 'University of Bergen' }],
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="print:break-inside-avoid">
      <h2 className="type-display text-xl">{title}</h2>
      <div className="mt-3 print:mt-1.5">{children}</div>
    </section>
  )
}

/**
 * A résumé that is also the printed one. On paper it is A4, black on white in every theme,
 * and link addresses that matter are written out.
 */
export function ResumePage() {
  return (
    <main className="min-h-dvh bg-sunken text-foreground sm:py-10 print:min-h-0 print:[color-scheme:light] print:bg-transparent print:py-0 print:[--background:Canvas] print:[--border-strong:GrayText] print:[--border:color-mix(in_oklab,CanvasText_22%,Canvas)] print:[--brand-text:CanvasText] print:[--foreground:CanvasText] print:[--muted-foreground:color-mix(in_oklab,CanvasText_72%,Canvas)]">
      <style href="keyline-resume" precedence="default">
        {'@page{size:A4;margin:14mm 15mm}@media print{html{font-size:14px}}'}
      </style>
      <div className="mx-auto flex max-w-[52rem] items-center justify-between gap-4 px-6 py-4 sm:px-0 sm:pt-0 print:hidden">
        <Link href="#home" variant="quiet" className="text-sm">
          Back to the site
        </Link>
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <PrinterIcon /> Print or save as PDF
        </Button>
      </div>
      <article className="mx-auto max-w-[52rem] bg-background p-6 sm:rounded-xl sm:p-14 sm:shadow-sm print:max-w-none print:rounded-none print:p-0 print:shadow-none">
        <header className="grid gap-x-12 gap-y-6 sm:grid-cols-[minmax(0,1fr)_auto] print:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h1 className="type-display text-4xl">{content.name}</h1>
            <p className="mt-1.5 text-lg text-muted-foreground">{content.does}</p>
          </div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] content-start gap-x-5 gap-y-1.5 text-sm print:gap-y-0.5">
            {content.contact.map((c) => (
              <div key={c.label} className="contents">
                <dt className="text-muted-foreground">{c.label}</dt>
                <dd>{c.href ? <Link href={c.href}>{c.text}</Link> : c.text}</dd>
              </div>
            ))}
          </dl>
        </header>
        <p className="mt-8 max-w-[64ch] print:mt-4 print:max-w-none">{content.summary}</p>
        <div className="mt-10 grid gap-10 print:mt-5 print:gap-5">
          <ExperienceList title="Work" items={content.work} className="[&>h2]:text-xl [&>ol]:mt-3" />
          <div className="grid gap-10 sm:grid-cols-2 print:grid-cols-2 print:gap-8">
            <Section title="Things to look at">
              <ul className="grid gap-2 print:gap-1">
                {content.projects.map((p) => (
                  <li key={p.name}>
                    <Link href={p.href} className="font-medium">
                      {p.name}
                    </Link>
                    <br />
                    <span className="text-muted-foreground">{p.text}</span>
                  </li>
                ))}
              </ul>
            </Section>
            <Section title="Tools and languages">
              <dl className="grid gap-2 print:gap-1">
                {content.skills.map((s) => (
                  <div key={s.name}>
                    <dt className="font-medium">{s.name}</dt>
                    <dd className="text-muted-foreground">{s.items}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          </div>
          <ExperienceList title="Study" items={content.study} className="[&>h2]:text-xl [&>ol]:mt-3" />
        </div>
      </article>
    </main>
  )
}
