/**
 * Every word on the site. The project "Blot" is an example: replace whatever is marked TODO.
 * After changing the name or the mark, make new icons with the command in README.md.
 */

// TODO: name, one sentence, the address of the site and of the source code.
export const site = {
  name: 'Blot',
  description: 'Covers keys, addresses and names in a log before you share it.',
  url: 'https://example.com',
  source: 'https://github.com/you/blot',
}

export const nav = [
  { label: 'Docs', href: '/docs' },
  { label: 'Changelog', href: '/changelog' },
]

export const home = {
  // TODO: what someone can do with it, in under ten words.
  headline: 'Share the log, not the password in it',
  // TODO: what it is, where it runs, and the one thing people worry about.
  line: 'Blot reads a log file and covers keys, addresses and names before you paste it anywhere. It runs on your machine and sends nothing.',
  // TODO: the shortest way to get it.
  install: 'npm install --global blot',
  // TODO: a real input and what your tool makes of it. Copy it from your terminal.
  before: {
    title: 'server.log',
    code: `POST /login user=mira@example.com 200
db postgres://app:hunter2@10.0.4.17/prod
GET /cart token=tk-9fK2xQ71bLmZ 500
retry in 3s`,
  },
  after: {
    title: 'blot server.log',
    code: `POST /login user=[email A] 200
db postgres://app:[password B]@[address C]/prod
GET /cart token=[key D] 500
retry in 3s`,
  },
  // TODO: what it does, as things and how. Three to six rows.
  detailsTitle: 'What it covers',
  details: [
    { term: 'Keys and tokens', text: 'Anything after token=, key= or secret=, and the word after Bearer.' },
    { term: 'Passwords in addresses', text: 'User and database stay, so the line still makes sense.' },
    { term: 'People', text: 'Email addresses, and the names you list in a file called .blot.' },
    { term: 'Machines', text: 'IP addresses. The same one gets the same letter all the way through.' },
  ],
  closing: 'Read it before you run it.',
}

export interface DocSection {
  id: string
  title: string
  text: string
  code?: { title?: string; source: string }
}
export interface Doc {
  href: string
  title: string
  description: string
  sections: DocSection[]
}

// TODO: your own pages. The order here is the order in the menu and of previous and next.
export const docs: { title: string; pages: Doc[] }[] = [
  {
    title: 'Start',
    pages: [
      {
        href: '/docs',
        title: 'Install and first run',
        description: 'From nothing to a log you can share, in two commands.',
        sections: [
          {
            id: 'install',
            title: 'Install',
            text: 'Blot needs Node 22 or newer. This installs it for the whole machine.',
            code: { title: 'Terminal', source: 'npm install --global blot' },
          },
          {
            id: 'first-run',
            title: 'Cover a file',
            text: 'Blot prints the covered text and leaves the file alone. Send it to a new file to keep it.',
            code: { title: 'Terminal', source: 'blot server.log > safe.log' },
          },
          {
            id: 'check',
            title: 'Look before you share',
            text: 'Blot finds patterns, not meaning. Read the result once, and add the words it missed to your list.',
          },
        ],
      },
      {
        href: '/docs/pipes',
        title: 'Use it in a pipe',
        description: 'Without a file name, Blot reads what other commands give it.',
        sections: [
          {
            id: 'follow',
            title: 'Follow a running log',
            text: 'Lines come out as they come in, so it works with commands that never end.',
            code: { title: 'Terminal', source: 'tail -f server.log | blot' },
          },
          {
            id: 'clipboard',
            title: 'Cover the clipboard',
            text: 'On a Mac, this replaces what you copied with the covered version.',
            code: { title: 'Terminal', source: 'pbpaste | blot | pbcopy' },
          },
        ],
      },
    ],
  },
  {
    title: 'Settings',
    pages: [
      {
        href: '/docs/words',
        title: 'Cover your own words',
        description: 'A list of names and patterns, in a file that stays with the project.',
        sections: [
          {
            id: 'list',
            title: 'Write a list',
            text: 'Make a file called .blot next to your logs, with one word on each line. Upper and lower case count as the same.',
            code: { title: '.blot', source: 'mira\nproject heron\nstaging.internal' },
          },
          {
            id: 'patterns',
            title: 'Use a pattern',
            text: 'A line between two slashes is a regular expression. The word after it is the label that appears in the result.',
            code: { title: '.blot', source: '/INV-\\d{6}/ invoice' },
          },
        ],
      },
    ],
  },
]

export const changelog = {
  title: 'Changelog',
  intro: 'Every release, newest first.',
  // TODO: your releases. Say what people can do now, not which files changed.
  entries: [
    {
      version: '0.3.0',
      date: '14 December 2026',
      dateTime: '2026-12-14',
      title: 'Cover your own words',
      text: 'Put names and patterns in a file called .blot, and they are covered like everything else.',
      changes: [
        {
          kind: 'added' as const,
          items: ['A .blot file with words and patterns', 'Labels for your own patterns'],
        },
        { kind: 'fixed' as const, items: ['A token at the very end of a line was missed'] },
      ],
    },
    {
      version: '0.2.0',
      date: '30 November 2026',
      dateTime: '2026-11-30',
      title: 'Works in a pipe',
      text: 'Blot reads from other commands and writes each line as it arrives.',
      changes: [{ kind: 'added' as const, items: ['Reading from standard input'] }],
    },
    {
      version: '0.1.0',
      date: '16 November 2026',
      dateTime: '2026-11-16',
      title: 'First version',
      text: 'Covers keys, passwords, email addresses and IP addresses in one file.',
      changes: [],
    },
  ],
}

export const footer = {
  // TODO: licence and who made it.
  note: 'MIT licence. Made by you.',
}

export const missing = {
  title: 'There is no page here',
  report: 'Report a broken link',
  reportHref: `${site.source}/issues`,
}
