import type { ReactNode } from 'react'
import { ArticleList, type ArticleListPost } from '@/components/blocks/article-list'
import { ContactPanel, type ContactPanelProps } from '@/components/blocks/contact-panel'
import { type Experience, ExperienceList } from '@/components/blocks/experience-list'
import { PersonIntro, type PersonIntroProps } from '@/components/blocks/person-intro'
import { type GridProject, ProjectGrid } from '@/components/blocks/project-grid'
import { type IndexedProject, ProjectIndex } from '@/components/blocks/project-index'
import { BoatScene, HallScene, HouseScene, StairScene, TracksScene } from '@/components/pages/game-scenes'
import { LedgerPicture, MarginPicture, RotaPicture, TrailPicture } from '@/components/pages/project-pictures'
import { Button } from '@/components/ui/button'
import { Link } from '@/components/ui/link'

/** Replace with your own. Leave out writing or experience if you have none, and the section goes too. */
const developer: {
  intro: PersonIntroProps
  projects: IndexedProject[]
  writing: ArticleListPost[]
  experience: Experience[]
  contact: ContactPanelProps
} = {
  intro: {
    name: 'Noor Haddad',
    does: 'builds booking and planning tools for places run by volunteers.',
    availability: { open: true, text: 'Free from February, up to four days a week' },
    email: 'noor@example.com',
    links: [
      { label: 'GitHub', href: '#github' },
      { label: 'Résumé', href: '#resume' },
    ],
    about: (
      <p>
        I like problems that begin with a paper list on a door. I sit with the people who use the list, build
        the smallest thing that replaces it, and stay until nobody calls me any more. Mostly TypeScript,
        Postgres and patience.
      </p>
    ),
  },
  projects: [
    {
      name: 'Room Seven',
      href: '#room-seven',
      line: 'One rehearsal room, nine bands, no more arguments',
      note: '2025',
      media: <RotaPicture />,
    },
    {
      name: 'Storgata 14',
      href: '#storgata',
      line: 'Shared costs for people who live together',
      note: '2025',
      media: <LedgerPicture />,
    },
    {
      name: 'Switchback',
      href: '#switchback',
      line: 'Trail runs planned by how much they climb',
      note: '2024',
      media: <TrailPicture />,
    },
    {
      name: 'Margin',
      href: '#margin',
      line: 'An editor where remarks stay beside the text',
      note: '2022',
      media: <MarginPicture />,
    },
  ],
  writing: [
    {
      title: 'What nine bands taught me about calendars',
      href: '#calendars',
      summary: 'Nobody books an hour. They book “after work, before the bus”.',
      date: '4 Dec 2026',
      dateTime: '2026-12-04',
    },
    {
      title: 'Deleting the settings page',
      href: '#settings',
      summary: 'Eleven switches, two of them ever touched.',
      date: '19 Oct 2026',
      dateTime: '2026-10-19',
    },
    {
      title: 'An offline list is a list with two authors',
      href: '#offline',
      date: '2 Sep 2026',
      dateTime: '2026-09-02',
    },
  ],
  experience: [
    { period: '2024 to now', role: 'Developer', place: 'on my own' },
    {
      period: '2021 to 2024',
      role: 'Front-end developer',
      place: 'a timetable company in Bergen',
      summary: 'Rebuilt the stop page, the one people open standing in the rain.',
    },
    { period: '2018 to 2021', role: 'Web developer', place: 'the city library' },
  ],
  contact: {
    title: 'Got a list on a door that should be something better?',
    email: 'noor@example.com',
    note: 'Tell me what the list is for and who writes on it. I answer within two days.',
    timeZone: 'Europe/Oslo',
    channels: [
      { label: 'GitHub', handle: 'noorh', href: '#github', use: 'for bugs' },
      { label: 'Signal', handle: 'noor.42', href: '#signal', use: 'for a quick question' },
    ],
  },
}

/** For someone whose work is best told in words: a sentence, a list of names, some writing, one address. */
export function PortfolioPage() {
  const { intro, projects, writing, experience, contact } = developer
  return (
    <main className="min-h-dvh bg-background px-4 pt-20 pb-14 text-foreground sm:px-6 lg:pt-32">
      <PersonIntro {...intro} />
      <ProjectIndex title="Work" projects={projects} className="mt-28 lg:mt-40" />
      {writing.length > 0 && (
        <ArticleList
          title="Writing"
          posts={writing}
          className="mt-28 max-w-[var(--page-width,72rem)] lg:mt-36"
        />
      )}
      {experience.length > 0 && (
        <ExperienceList
          title="Before this"
          items={experience}
          className="mx-auto mt-24 max-w-[var(--page-width,72rem)]"
        />
      )}
      <ContactPanel {...contact} className="mt-28" />
    </main>
  )
}

const maker: {
  name: string
  line: string
  featured: { name: string; line: string; href: string; action: string; scene: ReactNode }
  projects: GridProject[]
  about: string
  skills: { what: string; with: string }[]
  contact: ContactPanelProps
} = {
  name: 'Teodor Lind',
  line: 'Small games about being somewhere you should have left',
  featured: {
    name: 'Lamp Oil',
    line: 'One lamp, forty minutes of oil, and a house with more rooms than yesterday.',
    href: '#lamp-oil',
    action: 'Play the demo',
    scene: <HouseScene label="A house on a hill at night with one lit window. A lamp moves over it." />,
  },
  projects: [
    {
      name: 'The long hall',
      href: '#hall',
      line: 'A study in one corridor. The door that is open is never the same one.',
      media: <HallScene label="A corridor of closed doors with light from the one that is open" />,
    },
    {
      name: 'Down',
      href: '#down',
      line: 'One stair, no map.',
      media: <StairScene label="A stair going down into the dark" />,
    },
    {
      name: 'Herring Run',
      href: '#herring',
      line: 'A boat, a radio, and home before the weather.',
      media: <BoatScene label="A small boat on a dark swell with its lamp in the water" />,
    },
    {
      name: 'Signal Box',
      href: '#signal',
      line: 'Keep nine trains apart with six levers.',
      media: <TracksScene label="Railway tracks from above with one route lit" />,
    },
  ],
  about:
    'I make the whole thing: the rooms, the light, the sound of the door and the code that decides when it opens. Between my own games I do lighting and gameplay for other people’s.',
  skills: [
    { what: 'Lighting and mood', with: 'Unreal Engine 5, Blender' },
    { what: 'Gameplay code', with: 'C++, Blueprints, Godot' },
    { what: 'Sound that you notice too late', with: 'Reaper, a cupboard door' },
  ],
  contact: {
    title: 'Need a room to feel wrong?',
    email: 'teodor@example.com',
    note: 'Send a picture of the room. I take one contract at a time, the next from March.',
    timeZone: 'Asia/Kolkata',
    place: 'Pune',
    channels: [
      { label: 'itch.io', handle: 'teolind', href: '#itch', use: 'all games' },
      { label: 'YouTube', handle: 'Teo builds rooms', href: '#youtube', use: 'how they are made' },
    ],
  },
}

/** For someone whose work has to be seen: the newest thing fills the window, the rest are pictures. Best in Nightshift, dark. */
export function GamePortfolioPage() {
  const { name, line, featured, projects, about, skills, contact } = maker
  return (
    <main className="min-h-dvh bg-background text-foreground">
      <section className="dark relative isolate flex h-[92dvh] min-h-140 flex-col justify-between overflow-hidden bg-background p-4 text-foreground sm:p-8">
        <div className="absolute inset-0 -z-20">{featured.scene}</div>
        <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-t from-background to-transparent" />
        <header className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
          <h1 className="type-display text-2xl">{name}</h1>
          <p>{line}</p>
        </header>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="type-display text-6xl">{featured.name}</h2>
            <p className="mt-2 max-w-[38ch] text-lg">{featured.line}</p>
          </div>
          <Button size="lg" nativeButton={false} render={<a href={featured.href} />}>
            {featured.action}
          </Button>
        </div>
      </section>
      <div className="px-4 pb-14 sm:px-8">
        <ProjectGrid projects={projects} className="mt-5 max-w-none" />
        <section className="mt-28 grid gap-x-14 gap-y-10 lg:grid-cols-2">
          <p className="max-w-[34ch] text-2xl">{about}</p>
          <dl className="divide-y self-end border-y">
            {skills.map((s) => (
              <div key={s.what} className="flex flex-wrap justify-between gap-x-6 py-3">
                <dt>{s.what}</dt>
                <dd className="text-muted-foreground">{s.with}</dd>
              </div>
            ))}
          </dl>
        </section>
        <ContactPanel {...contact} className="mt-28 max-w-none" />
        <p className="mt-16 text-muted-foreground text-sm">
          <Link href="#press" variant="quiet">
            Press kits and pictures
          </Link>
        </p>
      </div>
    </main>
  )
}
