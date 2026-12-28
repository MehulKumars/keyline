/**
 * Every word on the site, and the path of every picture. The person and the work are invented:
 * replace whatever is marked TODO before you put this online.
 */

// TODO: your name, one sentence, your address on the web and your email.
export const site = {
  name: 'Your Name',
  description: 'Builds planning tools for places run by volunteers.',
  url: 'https://example.com',
  email: 'you@example.com',
}

export const nav = [
  { label: 'Work', href: '/' },
  { label: 'Résumé', href: '/resume' },
  { label: 'Contact', href: '/contact' },
]

export const intro = {
  // TODO: goes on from your name.
  does: 'builds planning tools for places run by volunteers.',
  // TODO: can people hire you now?
  availability: { open: true, text: 'Free from February, up to four days a week' },
  // TODO: how you work, in two or three sentences.
  about:
    'I like problems that begin with a paper list on a door. I sit with the people who use the list, build the smallest thing that replaces it, and stay until nobody calls me any more.',
  // TODO: your real accounts.
  links: [{ label: 'GitHub', href: 'https://github.com/you' }],
}

export interface Picture {
  /** Put the file in public/pictures and write '/pictures/name.png' here. Until then a drawing holds the place. */
  src?: string
  /** What is to be seen, for people who cannot see it. */
  alt: string
  /** What the drawing asks for, and in which size. */
  wanted: string
  size: string
  /** Another number draws another place. */
  seed: number
}
export interface Decision {
  title: string
  problem: string
  decision: string
  result: string
  picture?: Picture
}
export interface Project {
  slug: string
  name: string
  line: string
  year: string
  picture: Picture
  summary: string
  facts: { name: string; value: string }[]
  link?: { label: string; href: string }
  decisions: Decision[]
}

// TODO: three to five projects, the best one first. Each gets its own page at /work/<slug>.
export const projects: Project[] = [
  {
    slug: 'rehearsal-room',
    name: 'Rehearsal room',
    line: 'One room, nine bands, one calendar',
    year: '2026',
    picture: { alt: '', wanted: 'Your first project goes here', size: '1600 by 1000', seed: 1 },
    summary: 'Nine bands share one room. This calendar shows who has it next, and who would swap.',
    facts: [
      { name: 'My part', value: 'Design and code' },
      { name: 'Year', value: '2026' },
      { name: 'Made with', value: 'TypeScript, Postgres' },
    ],
    link: { label: 'Open the calendar', href: 'https://example.com' },
    decisions: [
      {
        title: 'Evenings, not hours',
        problem:
          'The first version sold the room by the hour. Bands booked too little and ran into each other.',
        decision: 'An evening has two halves, and you take one or both. Odd hours are no longer possible.',
        result: 'The week fits on one screen, and nobody has to work out an end time.',
        picture: { alt: '', wanted: 'The part this decision changed', size: '1600 by 1000', seed: 4 },
      },
      {
        title: 'Ask for a swap in the calendar',
        problem: 'Swaps were agreed in a group chat, where the calendar never heard about them.',
        decision: 'Tapping a taken evening sends its band one question with two answers.',
        result: 'The calendar on the door and the one on the phone say the same thing.',
      },
    ],
  },
  {
    slug: 'shared-costs',
    name: 'Shared costs',
    line: 'A ledger for people who live together',
    year: '2025',
    picture: { alt: '', wanted: 'Your second project goes here', size: '1600 by 1000', seed: 2 },
    summary: 'Who paid for what in a shared flat, settled once a month with as few payments as possible.',
    facts: [
      { name: 'My part', value: 'Everything' },
      { name: 'Year', value: '2025' },
      { name: 'Made with', value: 'React, SQLite' },
    ],
    decisions: [
      {
        title: 'Settle once a month',
        problem: 'Paying each other back after every shop made ten small payments a week.',
        decision:
          'The ledger only adds up. On the first of the month it lists the few payments that settle it.',
        result: 'One short list a month, and a reason beside every line.',
      },
    ],
  },
  {
    slug: 'trail-planner',
    name: 'Trail planner',
    line: 'Runs planned by climb, not by distance',
    year: '2024',
    picture: { alt: '', wanted: 'Your third project goes here', size: '1600 by 1000', seed: 3 },
    summary: 'Pick how much you want to climb today, and see the loops near you that do it.',
    facts: [
      { name: 'My part', value: 'Design and code' },
      { name: 'Year', value: '2024' },
      { name: 'Made with', value: 'React, open map data' },
    ],
    decisions: [
      {
        title: 'Climb comes first',
        problem: 'Ten flat kilometres and ten steep ones look the same in a list sorted by distance.',
        decision: 'The first question is how many metres up. Distance is only shown.',
        result: 'The list answers the question a runner has at the door.',
      },
    ],
  },
]

export const resume = {
  // TODO: two sentences, then your real jobs and studies.
  does: 'Developer of planning tools',
  summary:
    'Front-end and full-stack work, mostly for calendars and other things people check in a hurry. I like to own a tool from the first visit to the last bug.',
  place: 'Your city, works anywhere',
  work: [
    {
      period: '2024 to now',
      role: 'Independent developer',
      place: 'Your city',
      points: ['Something you made that someone could check', 'Something you changed, and for whom'],
    },
    {
      period: '2021 to 2024',
      role: 'Front-end developer',
      place: 'a company',
      points: ['The part you were responsible for', 'What works now that did not before'],
    },
  ],
  study: [{ period: '2018 to 2021', role: 'Your degree', place: 'Your university' }],
  skills: [
    { name: 'Every day', items: 'TypeScript, React, Postgres, Node' },
    { name: 'Often', items: 'Playwright, SQLite, Docker' },
    { name: 'Languages', items: 'The ones you can work in' },
  ],
}

export const contact = {
  // TODO: what people should write to you about, and how long an answer takes.
  title: 'Got a list on a door that should be something better?',
  note: 'Tell me what the list is for and who writes on it. I answer within two days.',
  timeZone: 'Europe/Oslo',
  channels: [{ label: 'GitHub', handle: 'you', href: 'https://github.com/you', use: 'for bugs' }],
}

export const missing = { title: 'There is no page here' }
