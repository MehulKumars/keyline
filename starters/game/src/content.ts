/**
 * Every word on the site, and the path of every picture. The game "Lamp Oil" is an example:
 * replace whatever is marked TODO before you put this online.
 */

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

// TODO: the game, one sentence about it, the address of the site, and who made it.
export const site = {
  name: 'Lamp Oil',
  description: 'One lamp, forty minutes of oil, and a house with more rooms than yesterday.',
  url: 'https://example.com',
  maker: 'Your studio',
  email: 'press@example.com',
}

export const nav = [
  { label: 'Devlog', href: '/devlog' },
  { label: 'Press kit', href: '/press' },
]

export const home = {
  // TODO: the picture people remember. Quiet in the lower half, because the title stands there.
  art: {
    alt: '',
    wanted: 'Key art goes here',
    size: '2560 by 1440, quiet in the lower half',
    seed: 0,
  } as Picture,
  // TODO: a sound file in public, such as '/wind.mp3'. It only plays after a press on the button.
  sound: undefined as string | undefined,
  // TODO: when it comes, and what may be hard to see or hear.
  release: 'Autumn 2027',
  warning: 'Darkness, being followed, one loud noise that you can switch off. No gore.',
  // TODO: your store pages. Icons: steam, windows, linux, mac, android, google-play, app-store, console, download.
  platforms: [
    {
      label: 'Wishlist on Steam',
      href: 'https://store.steampowered.com',
      icon: 'steam' as const,
      note: 'Windows and Linux',
    },
    {
      label: 'Play the demo',
      href: 'https://itch.io',
      icon: 'download' as const,
      note: '25 minutes, 900 MB',
    },
  ],
  // TODO: what you do in it, then what is against you.
  pitch: [
    'You are paid to count the rooms of a house nobody has bought. The list says eleven. On the first night you find twelve.',
    'Light is the only thing you own. Turn it up and you see more, turn it down and it lasts longer. Something in the house has noticed which one you do.',
  ],
  // TODO: three to six moments that look different from each other. The caption says what is going on.
  picturesTitle: 'Pictures from the game',
  pictures: [
    {
      caption: 'The cellar stair, which was shorter yesterday.',
      art: { alt: '', wanted: 'Screenshot goes here', size: '1920 by 1080', seed: 1 },
    },
    {
      caption: 'The hall on the second floor. One door is open.',
      art: { alt: '', wanted: 'Screenshot goes here', size: '1920 by 1080', seed: 2 },
    },
    {
      caption: 'Outside. You may leave whenever you like.',
      art: { alt: '', wanted: 'Screenshot goes here', size: '1920 by 1080', seed: 3 },
    },
  ] as { caption: string; art: Picture }[],
  // TODO: only dates you would say out loud.
  milestonesTitle: 'Where it stands',
  milestones: [
    {
      when: 'March 2026',
      title: 'First night playable',
      text: 'Eleven rooms, one of them wrong.',
      state: 'done' as const,
    },
    {
      when: 'December 2026',
      title: 'Demo',
      text: 'The first 25 minutes, with saves that carry over.',
      state: 'now' as const,
    },
    { when: 'Autumn 2027', title: 'Release', text: 'All seven nights.', state: 'next' as const },
  ],
  // TODO: what you measured, not what you hope.
  needsTitle: 'Will it run',
  needs: [
    { name: 'System', value: 'Windows 10 or later, or a current Linux' },
    { name: 'Graphics', value: 'GTX 1060 or RX 580, 6 GB' },
    { name: 'Memory', value: '8 GB' },
    { name: 'Disk', value: '6 GB, and an SSD if you can' },
    { name: 'Controls', value: 'Gamepad, or keyboard and mouse' },
  ],
  warningsTitle: 'Will it be too much',
  warnings: [
    'It is dark, and you are followed. You are never caught on screen.',
    'One loud noise, on the fourth night. A switch in the settings takes it out.',
    'Flicker can be turned off. The lamp then stays steady.',
  ],
}

export const press = {
  title: 'Press kit',
  intro: 'Everything you need to write about the game or show it. No form, no waiting.',
  // TODO: put press.zip in public and write { href: '/press.zip', size: '148 MB' }. The button then appears.
  zip: undefined as { href: string; size: string } | undefined,
  // TODO: the facts a writer checks first.
  facts: [
    { name: 'Made by', value: 'Your studio' },
    { name: 'Release', value: 'Autumn 2027. Demo out now' },
    { name: 'Runs on', value: 'Windows, Linux' },
    { name: 'Price', value: 'Not set yet' },
    { name: 'Length', value: 'About five hours, seven nights' },
    { name: 'Languages', value: 'English' },
  ],
  // TODO: ready to paste, in three lengths.
  texts: [
    { name: 'One line', text: 'One lamp, forty minutes of oil, and a house with more rooms than yesterday.' },
    {
      name: 'One paragraph',
      text: 'Lamp Oil is a quiet horror game about counting rooms. You are paid to list the rooms of an empty house, with one lamp and too little oil. Every night there is one room more, and something in the house has begun to count you.',
    },
    {
      name: 'The longer one',
      text: 'You arrive with a list that says eleven rooms. On the first night there are twelve. Lamp Oil gives you one tool, a lamp you can turn up or down: more light shows more, less light lasts longer. The house remembers which you choose and builds the next night around it. There is no fighting and no map. There is a list, a pencil, and forty minutes until it is dark.',
    },
  ],
  // TODO: large files without a logo on them. Each one gets its download button once it has a src.
  pictures: [
    {
      name: 'Key art',
      art: { alt: '', wanted: 'Key art without the title', size: '3840 by 2160', seed: 0 },
      wide: true,
    },
    { name: 'The hall', art: { alt: '', wanted: 'Screenshot goes here', size: '3840 by 2160', seed: 2 } },
    {
      name: 'The cellar stair',
      art: { alt: '', wanted: 'Screenshot goes here', size: '3840 by 2160', seed: 1 },
    },
  ] as { name: string; art: Picture; wide?: boolean }[],
  // These are made with the icons, from the name and src/mark.svg.
  marks: [
    { label: 'Title for dark backgrounds, SVG', href: '/lockup-dark.svg' },
    { label: 'Title for light backgrounds, SVG', href: '/lockup-light.svg' },
    { label: 'Mark, PNG', href: '/mark-dark.png' },
  ],
  // TODO: say yes clearly, streamers look for this line.
  rules: [
    'You may record, stream and earn money with it, from the first minute to the last.',
    'You may use every picture here without asking.',
    'Please do not show the last night before the release.',
  ],
  // TODO: real people and what they did.
  people: [
    { name: 'Your name', did: 'Code and the house' },
    { name: 'A second name', did: 'Light, models, animation' },
  ],
  contact: { title: 'Ask us', note: 'Keys, questions and interviews. Say when your text is due.' },
}

export type Block = { heading: string } | { text: string } | { art: Picture; caption: string }
export interface Entry {
  slug: string
  title: string
  summary: string
  date: string
  dateTime: string
  art?: Picture
  body: Block[]
}

export const devlog = {
  title: 'Devlog',
  intro: 'How the game is made, whenever there is something to show.',
  // TODO: your entries, newest first. Each gets its own page at /devlog/<slug>.
  entries: [
    {
      slug: 'the-wrong-door',
      title: 'How the house picks the wrong door',
      summary: 'Pure chance felt unfair, and a fixed plan was learned by the second evening.',
      date: '18 December 2026',
      dateTime: '2026-12-18',
      art: { alt: '', wanted: 'A picture of the problem', size: '1920 by 1080', seed: 5 },
      body: [
        {
          text: 'Every night one door opens that was not there before. For a long time a roll of the dice chose it. On paper that is scary. In the room it was only annoying.',
        },
        { heading: 'What went wrong with chance' },
        {
          text: 'Chance puts the new door next to you twice in a row, and then at the far end of the house for three nights. Players did not feel watched. They felt unlucky, and stopped looking.',
        },
        { heading: 'Counting instead' },
        {
          text: 'Now the house keeps a list of the doors you have looked at, and for how long. The new one appears where you looked least. If you check everything, it takes the door you checked first.',
        },
        {
          art: {
            alt: '',
            wanted: 'Before and after, or a drawing of the rule',
            size: '1920 by 1080',
            seed: 6,
          },
          caption: 'The brighter a door, the longer somebody looked at it.',
        },
        {
          text: 'It is one number for each door and about forty lines of code. Nobody has guessed the rule so far, but people began to say that the house knows them.',
        },
      ],
    },
    {
      slug: 'one-loud-noise',
      title: 'One loud noise, and a switch for it',
      summary: 'What the fourth night does when you have turned the bang off.',
      date: '27 November 2026',
      dateTime: '2026-11-27',
      body: [
        {
          text: 'There is one loud noise in the game. Some people cannot have that, or play beside someone who sleeps. So there is a switch, and it must not feel like a lesser game.',
        },
        {
          text: 'With the switch off, all the lamps in the house go out at once instead. It is silent, and in the tests it worked at least as well.',
        },
      ],
    },
    {
      slug: 'forty-minutes',
      title: 'Why the oil lasts forty minutes',
      summary: 'An hour was comfortable. Comfortable was the problem.',
      date: '30 October 2026',
      dateTime: '2026-10-30',
      body: [
        {
          text: 'With an hour of oil nobody ever turned the lamp down. With thirty minutes everybody did, all the time, and saw nothing of the house. At forty you start to do sums, and doing sums in the dark is the game.',
        },
      ],
    },
  ] as Entry[],
}

export const footer = {
  // TODO: who owns it.
  note: 'Made by your studio.',
}

export const missing = { title: 'This room is not on the list' }
