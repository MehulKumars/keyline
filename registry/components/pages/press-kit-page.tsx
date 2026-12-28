'use client'

import { DownloadSimpleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { BoatScene, HallScene, HouseScene, StairScene } from '@/components/pages/game-scenes'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'
import { Link } from '@/components/ui/link'

/** Replace with your own. Writers copy from here in a hurry, so keep every text ready to use. */
const content: {
  title: string
  intro: string
  zip: { label: string; href: string; size: string }
  facts: { name: string; value: ReactNode }[]
  texts: { name: string; text: string }[]
  pictures: { label: string; file: string; href: string; media: ReactNode; wide?: boolean }[]
  marks: { label: string; href: string }[]
  people: { name: string; did: string }[]
  rules: string[]
  contact: { name: string; email: string; note: string }
} = {
  title: 'Lamp Oil press kit',
  intro: 'Everything you need to write about the game or show it. No form, no waiting.',
  zip: { label: 'Download everything', href: '#all.zip', size: '148 MB' },
  facts: [
    { name: 'Made by', value: 'Lantern Room, three people' },
    { name: 'Release', value: 'Autumn 2027. Demo out now' },
    { name: 'Runs on', value: 'Windows, Linux' },
    { name: 'Price', value: 'Not set yet' },
    { name: 'Length', value: 'About five hours, seven nights' },
    { name: 'Languages', value: 'English, German, Hindi' },
    { name: 'Engine', value: 'Unreal Engine 5' },
    { name: 'Site', value: <Link href="#site">lampoil.example</Link> },
  ],
  texts: [
    { name: 'One line', text: 'One lamp, forty minutes of oil, and a house with more rooms than yesterday.' },
    {
      name: 'One paragraph',
      text: 'Lamp Oil is a quiet horror game about counting rooms. You are paid to list the rooms of an empty house, with one lamp and too little oil. Every night there is one room more, and something has learned how you use your light.',
    },
    {
      name: 'The longer one',
      text: 'You arrive with a list that says eleven rooms. On the first night there are twelve. Lamp Oil gives you one tool, a lamp you can turn up or down: more light shows more, less light lasts longer. The house changes only where you are not looking, and there is no fighting. Mrs. Vane, who keeps the keys, will answer three questions a night, and at least one answer is true. The game plays over seven nights and takes about five hours.',
    },
  ],
  pictures: [
    {
      label: 'The house',
      file: 'house.png, 3840 by 2160',
      href: '#house.png',
      media: <HouseScene label="A house on a hill with one lit window" />,
      wide: true,
    },
    {
      label: 'The hall',
      file: 'hall.png, 3840 by 2160',
      href: '#hall.png',
      media: <HallScene label="A corridor with one open door" />,
    },
    {
      label: 'The cellar stair',
      file: 'stair.png, 3840 by 2160',
      href: '#stair.png',
      media: <StairScene label="A stair going down" />,
    },
    {
      label: 'The ferry, from the ending',
      file: 'ferry.png, 3840 by 2160. Please keep it for the end of your text',
      href: '#ferry.png',
      media: <BoatScene label="A small boat at night" />,
      wide: true,
    },
  ],
  marks: [
    { label: 'Title, light, SVG', href: '#title-light.svg' },
    { label: 'Title, dark, SVG', href: '#title-dark.svg' },
    { label: 'Studio mark, SVG', href: '#mark.svg' },
  ],
  people: [
    { name: 'Tove Aldana', did: 'code and the house' },
    { name: 'Ravi Menon', did: 'light, models, animation' },
    { name: 'Ann-Kari Dahl', did: 'sound and all the voices' },
  ],
  rules: [
    'You may record, stream and earn money with it, from the first minute to the last.',
    'You may use every picture here without asking.',
    'Please do not show what is behind the fourteenth door before the release.',
  ],
  contact: {
    name: 'Tove',
    email: 'press@lampoil.example',
    note: 'Keys, questions and interviews. Answers within a day.',
  },
}

function Block({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section
      id={id}
      className="grid gap-x-14 gap-y-5 border-t py-12 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-16"
    >
      <h2 className="font-semibold text-xl">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** Facts, texts to copy, pictures to download, what is allowed, and who answers. In the order a writer needs them. */
export function PressKitPage() {
  const { contact } = content
  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pt-16 pb-12 lg:pt-24">
          <div>
            <h1 className="type-display text-5xl">{content.title}</h1>
            <p className="mt-3 max-w-[48ch] text-lg text-muted-foreground">{content.intro}</p>
          </div>
          <Button size="lg" nativeButton={false} render={<a href={content.zip.href} download />}>
            <DownloadSimpleIcon weight="bold" />
            {content.zip.label}, {content.zip.size}
          </Button>
        </header>

        <Block title="Facts">
          <DescriptionList layout="grid" className="text-base">
            {content.facts.map((f) => (
              <DescriptionItem key={f.name} term={f.name} className="content-start">
                {f.value}
              </DescriptionItem>
            ))}
          </DescriptionList>
        </Block>

        <Block title="Texts">
          <div className="grid max-w-3xl gap-8">
            {content.texts.map((t) => (
              <div key={t.name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6">
                <p className="text-muted-foreground text-sm">{t.name}</p>
                <CopyButton value={t.text} label={`Copy: ${t.name.toLowerCase()}`} className="row-span-2" />
                <p className="mt-1 max-w-[62ch]">{t.text}</p>
              </div>
            ))}
          </div>
        </Block>

        <Block title="Pictures">
          <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
            {content.pictures.map((p) => (
              <li key={p.href} className={p.wide ? 'sm:col-span-2' : undefined}>
                <div className="image-edge aspect-video overflow-hidden rounded-xl">{p.media}</div>
                <div className="mt-2.5 flex items-start justify-between gap-4">
                  <div className="min-w-0 text-sm">
                    <p className="font-medium">{p.label}</p>
                    <p className="text-muted-foreground">{p.file}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    aria-label={`Download: ${p.label}`}
                    render={<a href={p.href} download />}
                  >
                    <DownloadSimpleIcon weight="bold" /> Download
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-2">
            {content.marks.map((m) => (
              <li key={m.href}>
                <Link href={m.href} download>
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="What you may do">
          <ul className="grid max-w-[60ch] gap-3">
            {content.rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Block>

        <Block title="People">
          <ul className="divide-y border-y">
            {content.people.map((p) => (
              <li key={p.name} className="grid gap-x-8 py-3 sm:grid-cols-[14rem_minmax(0,1fr)]">
                <span className="font-medium">{p.name}</span>
                <span className="text-muted-foreground">{p.did}</span>
              </li>
            ))}
          </ul>
        </Block>

        <Block title={`Ask ${contact.name}`} id="contact">
          <p className="flex flex-wrap items-center gap-x-2">
            <a
              href={`mailto:${contact.email}`}
              className="type-display wrap-anywhere rounded-sm text-3xl underline decoration-2 decoration-brand-line underline-offset-[0.14em] hover:decoration-brand"
            >
              {contact.email}
            </a>
            <CopyButton value={contact.email} label="Copy the address" size="icon" />
          </p>
          <p className="mt-3 text-muted-foreground">{contact.note}</p>
        </Block>
      </div>
    </main>
  )
}
