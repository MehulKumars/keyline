import { clock, DAY, HOUR, startOfDay } from './time'
import type {
  Comment,
  Data,
  Display,
  Goal,
  Hold,
  Issue,
  Notice,
  Person,
  Priority,
  Project,
  StatusId,
  Team,
} from './types'

/*
 * A made-up company, Skerry, that sells tickets for island ferries. Every time is counted back from
 * now, so the work is always fresh.
 */

const people: Person[] = [
  ['kr', 'Kavita Rao', 'Booking', 'ember'],
  ['ra', 'Rune Aasen', 'Gate, team lead', 'teal'],
  ['nb', 'Nadia Belkacem', 'Design', 'violet'],
  ['jv', 'Joost Vermeer', 'Platform, team lead', 'moss'],
  ['ed', 'Elif Demir', 'Booking, team lead', 'sky'],
  ['sw', 'Sam Whitlock', 'Customer support', 'wine'],
  ['ps', 'Paulo Siqueira', 'Platform', 'ochre'],
  ['hs', 'Hye-jin Seo', 'Gate', 'pink'],
].map(([id, name, role, color]) => ({
  id: id as string,
  name: name as string,
  role: role as string,
  color: `var(--p-${color})`,
  email: `${name
    ?.split(' ')[0]
    ?.toLowerCase()
    .replace(/[^a-z]/g, '')}@skerry.example`,
}))

const teams: Team[] = [
  {
    id: 'bok',
    key: 'BOK',
    name: 'Booking',
    about: 'The website where people buy a crossing.',
    members: ['kr', 'ed', 'nb', 'sw'],
    cycleDays: 14,
  },
  {
    id: 'gat',
    key: 'GAT',
    name: 'Gate',
    about: 'The scanner at the quay and the screen above it.',
    members: ['ra', 'hs', 'nb', 'kr'],
    cycleDays: 14,
  },
  {
    id: 'plt',
    key: 'PLT',
    name: 'Platform',
    about: 'Timetable, payments and everything that must not stop.',
    members: ['jv', 'ps', 'ed'],
    cycleDays: 14,
  },
]

const labels = [
  ['bug', 'Bug'],
  ['feature', 'Feature'],
  ['polish', 'Polish'],
  ['speed', 'Speed'],
  ['access', 'Accessibility'],
  ['money', 'Money'],
  ['legal', 'Legal'],
  ['debt', 'Clean-up'],
  ['customer', 'Asked by a customer'],
].map(([id, name]) => ({ id: id as string, name: name as string }))

export const DEFAULT_DISPLAY: Display = {
  layout: 'list',
  group: 'status',
  order: 'priority',
  closed: 'week',
  subIssues: true,
  empty: false,
  shown: ['id', 'trail', 'labels', 'project', 'due', 'pull'],
}

/** The cycle that runs now has this number in every team. */
export const CYCLE_NOW = 21

interface More {
  body?: string
  due?: number
  parent?: string
  milestone?: string
  blocks?: string[]
  related?: string[]
  pull?: [number, string, 'open' | 'merged' | 'draft']
  source?: [NonNullable<Issue['source']>['kind'], string]
  /** `who@daysAgo: text`. */
  says?: string[]
  closed?: number
  cycle?: number | null
  /** What was said with a pass, by place in the list of holds. */
  notes?: Record<number, string>
}
/** team number, title, status, priority, creator, labels, project, estimate, holds, more. Holds are `who:daysAgo`. */
type Line = [number, string, StatusId, Priority, string, string, string, number, string, More?]

const lines: Record<string, Line[]> = {
  bok: [
    [
      412,
      'Vehicle length is asked twice when the return has another car',
      'doing',
      2,
      'sw',
      'bug customer',
      'deck',
      3,
      '-:9.2,ed:8.1,nb:6.4,kr:2.6',
      {
        due: 2,
        milestone: 'deck-2',
        pull: [1183, 'Ask for the return vehicle once', 'open'],
        related: ['BOK-398', 'PLT-203'],
        source: ['support', 'Ticket 20871, Mrs Halvorsen'],
        notes: {
          1: 'Can you say how big this is?',
          2: 'The form needs another order of questions before we touch the code.',
          3: 'New order is in the file. Return vehicle comes after the return date, not before.',
        },
        body: `Someone who drives out in a van and comes back in a small car has to type the length of the van again before the site lets them enter the second one.

## What happens

1. Pick a return crossing and tick **Another vehicle on the way back**
2. Enter the registration of the second car
3. The length goes back to that of the first vehicle, and the price with it

## What should happen

- The length belongs to a vehicle and not to a crossing
- Changing one leg never changes the other
- The price is shown again only when it really changed

About one return in nine has two vehicles, so this is not rare. \`leg.vehicleId\` already exists in the basket, the form just never writes to it.`,
        says: [
          'sw@9: Three people rang about this on Saturday. Two of them paid for a 7 metre van twice.',
          'nb@6.2: I moved the vehicle question behind the date. That also removes the empty state we never liked.',
          'nb@2.7: Order is settled, passing it to you @Kavita. The copy for the hint is in the file too.',
          'kr@1.1: Basket part is done. The price flickers once when the second length comes in, looking at that now.',
          'ed@0.3: Can we have it before the Easter timetable opens? That is when the vans come.',
        ],
      },
    ],
    [
      413,
      'Move the length from the crossing to the vehicle',
      'done',
      2,
      'kr',
      '',
      'deck',
      2,
      'kr:2.6',
      {
        parent: 'BOK-412',
        closed: 1.2,
        milestone: 'deck-2',
        pull: [1179, 'Give every vehicle its own length', 'merged'],
      },
    ],
    [
      414,
      'Show the price again only when it changed',
      'doing',
      3,
      'kr',
      '',
      'deck',
      1,
      'kr:1.1',
      { parent: 'BOK-412', milestone: 'deck-2' },
    ],
    [
      415,
      'Hint under the length field for roof boxes and bike racks',
      'todo',
      3,
      'nb',
      'polish',
      'deck',
      1,
      'kr:2.6',
      { parent: 'BOK-412', milestone: 'deck-2' },
    ],
    [
      398,
      'Price per metre on the ticket and not only at checkout',
      'review',
      2,
      'ed',
      'feature money',
      'deck',
      3,
      'ed:16,kr:12.5,ed:0.6',
      {
        milestone: 'deck-2',
        pull: [1176, 'Show the price per metre early', 'open'],
        due: 1,
        says: ['kr@0.7: Ready to read. The rounding follows PLT-203, so look at that one first.'],
      },
    ],
    [
      421,
      'Give money back by itself when a sailing is cancelled',
      'doing',
      1,
      'ed',
      'feature money',
      'refunds',
      5,
      'ed:7,kr:5.2',
      {
        due: 4,
        milestone: 'ref-1',
        blocks: ['BOK-431'],
        body: 'When the harbour cancels a sailing, everyone on it should have the money back within a day, without writing to us.\n\n- [x] List of bookings on a sailing\n- [x] Skip those already moved to another boat\n- [ ] Send the refunds in groups of 50\n- [ ] One email per booking, not per ticket',
        says: ['sw@4: In the storm week of November this was 2,140 emails by hand.'],
      },
    ],
    [
      431,
      'Email that says how much comes back and when',
      'todo',
      2,
      'nb',
      'feature',
      'refunds',
      2,
      'nb:5,sw:1.4',
      { milestone: 'ref-1', notes: { 1: 'Does this answer what people really ask on the phone?' } },
    ],
    [
      425,
      'Refund to a card that has run out in the meantime',
      'todo',
      2,
      'jv',
      'money',
      'refunds',
      3,
      'kr:4.1',
      { milestone: 'ref-2' },
    ],
    [
      408,
      'Contrast of the grey sailing times is too low',
      'review',
      3,
      'hs',
      'access bug',
      '',
      1,
      'nb:11,kr:9,nb:1.9',
      { pull: [1181, 'Darker times in the list of sailings', 'open'] },
    ],
    [
      417,
      'Search does not find “Vaerøy” without the ø',
      'todo',
      2,
      'sw',
      'bug customer',
      '',
      2,
      'ed:6.5',
      { source: ['support', 'Ticket 20902'], due: 9 },
    ],
    [
      419,
      'Screen reader reads the price before the name of the boat',
      'todo',
      3,
      'nb',
      'access',
      '',
      1,
      'kr:3.3',
    ],
    [
      402,
      'Loading the timetable takes four seconds on a phone',
      'doing',
      2,
      'ed',
      'speed',
      '',
      5,
      'kr:19,jv:15,ed:3.8',
      {
        pull: [1168, 'Load one week at a time', 'draft'],
        says: [
          'jv@4: Half of it was the query, that is solved in PLT-198. The rest is the month of sailings we send along and nobody looks at.',
        ],
      },
    ],
    [
      427,
      'Booker for a school class: one payment, many names',
      'backlog',
      2,
      'ed',
      'feature',
      'groups',
      8,
      'ed:12',
    ],
    [428, 'Teachers go free, one for every ten pupils', 'backlog', 3, 'ed', 'money', 'groups', 3, '-:12'],
    [
      429,
      'Let a class change its number until the day before',
      'backlog',
      3,
      'sw',
      'customer',
      'groups',
      5,
      '-:10',
    ],
    [
      433,
      'Add a ticket to the phone wallet from the confirmation',
      'backlog',
      2,
      'nb',
      'feature',
      'wallet',
      5,
      '-:8',
    ],
    [
      406,
      'Remember the harbour someone left from last time',
      'done',
      3,
      'nb',
      'polish',
      '',
      1,
      'nb:22,kr:14',
      { closed: 6.4 },
    ],
    [
      410,
      'Wrong month when the browser is set to Norwegian',
      'done',
      1,
      'sw',
      'bug',
      '',
      2,
      'ed:10,kr:9.5',
      { closed: 8.2, pull: [1159, 'Read dates in every language', 'merged'] },
    ],
    [
      404,
      'Bicycle and trailer count as two bicycles',
      'done',
      2,
      'sw',
      'bug money',
      'deck',
      2,
      'kr:18,ed:12',
      { closed: 4.1, milestone: 'deck-1' },
    ],
    [
      396,
      'Choose a deck space by the metre',
      'done',
      1,
      'ed',
      'feature',
      'deck',
      8,
      'nb:41,kr:32',
      { closed: 13, cycle: 20, milestone: 'deck-1', pull: [1131, 'Deck space by the metre', 'merged'] },
    ],
    [
      391,
      'Offer the next boat when this one is full',
      'done',
      2,
      'sw',
      'feature customer',
      '',
      5,
      'ed:38,kr:30',
      { closed: 16, cycle: 20 },
    ],
    [
      388,
      'Countdown on the seat hold in the basket',
      'canceled',
      4,
      'nb',
      'polish',
      '',
      2,
      'nb:33',
      { closed: 15, cycle: 20, says: ['ed@15: It made people nervous in the test. Leaving it out.'] },
    ],
    [
      436,
      'Dogs are free but the form asks for a price class',
      'triage',
      0,
      'sw',
      'bug',
      '',
      0,
      '-:0.2',
      {
        cycle: null,
        source: ['support', 'Ticket 20931'],
        body: 'Mr Eidem wrote: *“I bought a child ticket for the dog because the page would not let me go on.”*\n\nHe is right, the price class has no empty choice.',
      },
    ],
    [
      437,
      'Company wants one invoice for eleven bookings',
      'triage',
      0,
      'sw',
      'money customer',
      '',
      0,
      '-:0.9',
      {
        cycle: null,
        source: ['email', 'accounts@nordhavet-fisk.example'],
        body: 'They cross every Tuesday and Thursday with a lorry and get eleven receipts a month.',
      },
    ],
    [
      438,
      'Map of the harbour is upside down on an iPad',
      'triage',
      0,
      'hs',
      'bug',
      '',
      0,
      '-:1.3',
      { cycle: null },
    ],
  ],
  gat: [
    [
      231,
      'Scan tickets for a whole sailing without a signal',
      'doing',
      1,
      'ra',
      'feature',
      'offline',
      8,
      'ra:14,hs:11,ra:4.7',
      {
        due: 6,
        milestone: 'off-2',
        blocks: ['GAT-236', 'GAT-240'],
        pull: [612, 'Keep the passenger list on the device', 'open'],
        body: 'The quay on Rødøy has no signal in fog. The scanner has to know the passenger list before the boat comes.\n\n- [x] Load the list when the device is on Wi-Fi\n- [x] Mark a ticket as used on the device\n- [ ] Tell the other scanner on the same quay\n- [ ] Send everything when the signal is back',
        says: [
          'hs@4.8: Loading and marking work. The part between two scanners is yours, I have never done Bluetooth.',
          'ra@2: Two devices now find each other in about four seconds.',
        ],
        notes: {
          1: 'You know the scanner best.',
          2: 'Loading works, the talk between two devices is yours.',
        },
      },
    ],
    [
      236,
      'Two scanners must not let the same ticket through twice',
      'todo',
      1,
      'ra',
      '',
      'offline',
      5,
      'ra:4.7',
      { milestone: 'off-2' },
    ],
    [
      240,
      'Count of people on board when the signal comes back',
      'todo',
      2,
      'hs',
      'legal',
      'offline',
      3,
      'hs:6',
      {
        milestone: 'off-2',
        due: 11,
        body: 'The coast guard may ask for this number at any time, so it has to be right within a minute.',
      },
    ],
    [
      238,
      'Say why a ticket was refused, in words',
      'review',
      2,
      'nb',
      'polish',
      '',
      2,
      'nb:13,hs:8.5,nb:0.4',
      {
        pull: [618, 'Reasons instead of codes', 'open'],
        says: ['hs@0.5: “Wrong day” is there now. I left out “error 14”, nobody could tell me what it was.'],
      },
    ],
    [
      233,
      'Green screen can not be told from red in the sun',
      'doing',
      1,
      'ra',
      'access bug',
      '',
      3,
      'nb:9.5,hs:3.1',
      {
        due: 0,
        notes: { 1: 'Use the shape, not only the colour: a tick fills the screen, a cross does too.' },
      },
    ],
    [235, 'Scanner sleeps while a car drives up', 'todo', 2, 'hs', 'bug', '', 1, 'hs:5.5'],
    [
      241,
      'Let the crew add someone who came without a ticket',
      'todo',
      3,
      'ra',
      'feature money',
      '',
      5,
      '-:5',
    ],
    [227, 'Read the ticket from a cracked phone screen', 'backlog', 3, 'ra', 'polish', '', 5, '-:20'],
    [229, 'Boarding list for wheelchairs first', 'backlog', 2, 'sw', 'access customer', '', 3, '-:17'],
    [
      243,
      'Ticket in the phone wallet opens at the gate by itself',
      'backlog',
      2,
      'hs',
      'feature',
      'wallet',
      8,
      '-:8',
    ],
    [
      224,
      'Battery left on the lock screen of the scanner',
      'done',
      4,
      'hs',
      'polish',
      '',
      1,
      'hs:12',
      { closed: 5.2 },
    ],
    [
      226,
      'App closes when a ticket has no name',
      'done',
      1,
      'ra',
      'bug',
      '',
      2,
      'hs:9',
      { closed: 7.1, pull: [604, 'Do not trust the name field', 'merged'] },
    ],
    [
      219,
      'Load the passenger list the evening before',
      'done',
      2,
      'ra',
      'feature',
      'offline',
      5,
      'ra:36,hs:28',
      { closed: 14, cycle: 20, milestone: 'off-1' },
    ],
    [
      245,
      'Beep is too quiet next to the ramp',
      'triage',
      0,
      'ra',
      '',
      '',
      0,
      '-:0.5',
      { cycle: null, body: 'From the crew of the Skarven. They hold the scanner to their ear.' },
    ],
    [
      246,
      'Ticket from last year was let through',
      'triage',
      0,
      'hs',
      'bug',
      '',
      0,
      '-:0.1',
      {
        cycle: null,
        source: ['support', 'Crew of the Havørn'],
        body: 'Same date, other year. We only compare day and month.',
      },
    ],
  ],
  plt: [
    [
      203,
      'Round the price per metre the same way everywhere',
      'review',
      2,
      'kr',
      'bug money',
      'deck',
      2,
      'kr:13,ps:10,jv:1.3',
      { milestone: 'deck-2', blocks: ['BOK-398'], pull: [871, 'One place for rounding', 'open'] },
    ],
    [
      206,
      'Change one sailing without publishing the whole timetable',
      'doing',
      1,
      'jv',
      'feature',
      'times',
      8,
      'jv:18,ps:12,jv:9.4',
      {
        due: -1,
        milestone: 'tim-1',
        pull: [866, 'Publish single sailings', 'draft'],
        body: 'Moving the 07:15 by ten minutes publishes 4,300 sailings and takes six minutes. The harbour office waits and rings us.',
        says: [
          'ps@9.6: The model is ready. What is left is what happens to people who already booked, and I think you should decide that.',
          'jv@3: Still waiting for the harbour office to say how late is late.',
        ],
        notes: { 2: 'What happens to people who already booked is your call.' },
      },
    ],
    [
      207,
      'Tell booked passengers when a sailing moves',
      'todo',
      2,
      'jv',
      'feature',
      'times',
      3,
      'ps:8',
      { milestone: 'tim-1' },
    ],
    [
      209,
      'Undo for the harbour office',
      'todo',
      3,
      'nb',
      'feature',
      'times',
      3,
      'ps:4.4',
      { milestone: 'tim-2' },
    ],
    [
      198,
      'Timetable query reads every sailing since 2019',
      'done',
      1,
      'jv',
      'speed debt',
      '',
      3,
      'ps:16,jv:8',
      { closed: 3.6, pull: [858, 'Read only what is still to come', 'merged'] },
    ],
    [
      211,
      'Payment provider changes its address on 1 February',
      'todo',
      1,
      'ps',
      'debt legal',
      '',
      2,
      'jv:7.7',
      { due: 12 },
    ],
    [
      204,
      'Nightly copy of the bookings has not been tested since August',
      'doing',
      2,
      'ps',
      'debt',
      '',
      3,
      'ps:6.2',
    ],
    [212, 'Alarm goes off when the last boat has sailed', 'todo', 3, 'jv', 'bug', '', 1, 'ps:3'],
    [
      213,
      'Keep passenger lists for 30 days and then forget them',
      'backlog',
      2,
      'ed',
      'legal',
      '',
      5,
      '-:11',
    ],
    [201, 'Move the storm warnings out of the main database', 'backlog', 4, 'jv', 'debt', '', 5, '-:24'],
    [
      192,
      'Alarms only wake one person',
      'done',
      2,
      'jv',
      'polish',
      'alarms',
      3,
      'jv:44,ps:35',
      { closed: 15, cycle: 20 },
    ],
    [
      194,
      'Say in the alarm what to do first',
      'done',
      3,
      'ps',
      'polish',
      'alarms',
      2,
      'ps:30',
      { closed: 17, cycle: 20 },
    ],
    [
      214,
      'Payment times out on Fridays at five',
      'triage',
      0,
      'ps',
      'bug money',
      '',
      0,
      '-:0.3',
      {
        cycle: null,
        source: ['alarm', 'Payments, slow answers'],
        body: 'Third Friday in a row. 41 payments took longer than 20 seconds, all of them between 16:58 and 17:06.',
      },
    ],
  ],
}

const RANKS: Record<Priority, number> = { 0: 5, 1: 1, 2: 2, 3: 3, 4: 4 }

function build(team: Team, line: Line, index: number): Issue {
  const [n, title, status, priority, creator, tags, project, estimate, held, more = {}] = line
  const back = (days: number) => clock.now - days * DAY
  const holds: Hold[] = held.split(',').map((part, i) => {
    const [who, days] = part.split(':')
    return { who: who === '-' ? null : (who as string), from: back(Number(days)), note: more.notes?.[i] }
  })
  const id = `${team.key}-${n}`
  const created = holds[0]?.from ?? clock.now
  const comments: Comment[] = (more.says ?? []).map((text, i) => {
    const [, who, days, body] = text.match(/^(\w+)@([\d.]+): (.*)$/s) ?? []
    return { id: `${id}-c${i}`, who: who as string, at: back(Number(days)), body: body as string }
  })
  const closed = more.closed === undefined ? undefined : back(more.closed)
  const last = holds.at(-1)
  const open = status === 'doing' || status === 'review' || status === 'done'
  const all: Issue['changes'] = [
    { id: `${id}-made`, who: creator, at: created, field: 'created' },
    ...(open && last
      ? [
          {
            id: `${id}-go`,
            who: last.who ?? creator,
            at: Math.min(last.from + 5 * HOUR, clock.now - HOUR / 3),
            field: 'status' as const,
            to: 'doing',
          },
        ]
      : []),
    ...(more.pull
      ? [
          {
            id: `${id}-pull`,
            who: last?.who ?? creator,
            at: (last?.from ?? created) + 7 * HOUR,
            field: 'pull' as const,
            to: String(more.pull[0]),
          },
        ]
      : []),
    ...(status === 'review' && last
      ? [
          {
            id: `${id}-rev`,
            who: holds.at(-2)?.who ?? creator,
            at: last.from,
            field: 'status' as const,
            to: 'review',
          },
        ]
      : []),
    ...(closed
      ? [{ id: `${id}-end`, who: last?.who ?? creator, at: closed, field: 'status' as const, to: status }]
      : []),
  ]
  const changes = all.filter((change) => change.at < clock.now)
  const inCycle =
    more.cycle !== undefined ? more.cycle : status === 'backlog' || status === 'triage' ? null : CYCLE_NOW
  return {
    id,
    team: team.id,
    title,
    body: more.body ?? '',
    status,
    priority,
    holds,
    creator,
    labels: tags ? tags.split(' ') : [],
    project: project || undefined,
    milestone: more.milestone,
    cycle: inCycle ?? undefined,
    estimate: estimate || undefined,
    due: more.due === undefined ? undefined : startOfDay(clock.now) + more.due * DAY,
    parent: more.parent,
    relations: [
      ...(more.blocks ?? []).map((other) => ({ kind: 'blocks' as const, id: other })),
      ...(more.related ?? []).map((other) => ({ kind: 'related' as const, id: other })),
    ],
    created,
    updated: Math.max(
      created,
      closed ?? 0,
      last?.from ?? 0,
      ...comments.map((c) => c.at),
      ...changes.map((c) => c.at),
    ),
    closed,
    rank: RANKS[priority] * 100 + index,
    comments,
    changes,
    watchers: [...new Set([creator, ...holds.flatMap((h) => h.who ?? []), ...comments.map((c) => c.who)])],
    pull: more.pull && { number: more.pull[0], title: more.pull[1], state: more.pull[2] },
    source: more.source && { kind: more.source[0], name: more.source[1] },
  }
}

export function seed(): Data {
  const day = (offset: number) => startOfDay(clock.now) + offset * DAY
  const issues: Record<string, Issue> = {}
  for (const team of teams)
    (lines[team.id] ?? []).forEach((line, i) => {
      const issue = build(team, line, i)
      issues[issue.id] = issue
    })
  // A relation is seen from both sides.
  for (const issue of Object.values(issues))
    for (const { kind, id } of [...issue.relations]) {
      const back = kind === 'blocks' ? 'blocked' : kind === 'blocked' ? 'blocks' : 'related'
      const other = issues[id]
      if (other && !other.relations.some((r) => r.id === issue.id))
        other.relations.push({ kind: back, id: issue.id })
    }

  const goals: Goal[] = [
    {
      id: 'summer',
      name: 'Ready for the summer timetable',
      summary: 'Twice the sailings, the same three people at the harbour office.',
      owner: 'ed',
      end: day(128),
    },
    {
      id: 'calls',
      name: 'Fewer calls to the harbour office',
      summary: 'Half of all calls are about money that comes back or a class that changed.',
      owner: 'sw',
      end: day(190),
    },
  ]
  const projects: Project[] = [
    {
      id: 'deck',
      name: 'Car deck by the metre',
      summary: 'Sell the space a vehicle takes, not a “car ticket”.',
      body: 'A camper of eight metres pays the same as a small car today, and the deck is full before the boat is. We sell metres instead.\n\n## Not part of it\n\n- Lorries with a contract, they keep their own price\n- Height, the crew checks that by hand',
      teams: ['bok', 'plt'],
      lead: 'ed',
      status: 'running',
      priority: 1,
      start: day(-46),
      end: day(26),
      goal: 'summer',
      milestones: [
        { id: 'deck-1', name: 'One way', at: day(-12) },
        { id: 'deck-2', name: 'Returns and two vehicles', at: day(9) },
        { id: 'deck-3', name: 'All lines', at: day(24) },
      ],
      updates: [
        {
          id: 'u1',
          who: 'ed',
          at: clock.now - 1.2 * DAY,
          health: 'good',
          body: 'One way is live on the Rødøy line since last Tuesday: 214 vehicles, two wrong lengths, both put right at the gate. Returns are waiting for one form and for the rounding.',
        },
        {
          id: 'u2',
          who: 'ed',
          at: clock.now - 9 * DAY,
          health: 'risk',
          body: 'Rounding is done in three places and gives three prices. We stopped for two days to make it one.',
        },
      ],
    },
    {
      id: 'offline',
      name: 'Gate works without signal',
      summary: 'Scan a whole sailing in fog, with two scanners, and be right afterwards.',
      body: 'Four of our eleven quays lose the signal in bad weather, which is when boats are late and people are wet.',
      teams: ['gat'],
      lead: 'ra',
      status: 'running',
      priority: 1,
      start: day(-38),
      end: day(40),
      goal: 'summer',
      milestones: [
        { id: 'off-1', name: 'List on the device', at: day(-14) },
        { id: 'off-2', name: 'Two scanners', at: day(16) },
        { id: 'off-3', name: 'Four quays', at: day(38) },
      ],
      updates: [
        {
          id: 'u3',
          who: 'ra',
          at: clock.now - 2.4 * DAY,
          health: 'risk',
          body: 'Two devices find each other, but only when both screens are on. If that stays so, the crew has to hold two scanners awake, and they will not.',
        },
      ],
    },
    {
      id: 'times',
      name: 'Timetable changes in a minute',
      summary: 'Move one sailing without publishing 4,300 others.',
      body: 'The harbour office changes about 60 sailings a week. Each change takes six minutes in which nobody can book.',
      teams: ['plt'],
      lead: 'jv',
      status: 'running',
      priority: 1,
      start: day(-24),
      end: day(18),
      goal: 'summer',
      milestones: [
        { id: 'tim-1', name: 'One sailing', at: day(3) },
        { id: 'tim-2', name: 'Undo', at: day(17) },
      ],
      updates: [
        {
          id: 'u4',
          who: 'jv',
          at: clock.now - 5 * DAY,
          health: 'late',
          body: 'I have held the main issue for over a week, waiting for an answer about booked passengers. I meet the harbour office on Thursday and will come back with a yes or a no.',
        },
      ],
    },
    {
      id: 'refunds',
      name: 'Refunds without a phone call',
      summary: 'A cancelled sailing pays itself back within a day.',
      body: 'In the storm week of November, Sam answered 2,140 emails that all asked for the same thing.',
      teams: ['bok'],
      lead: 'kr',
      status: 'running',
      priority: 2,
      start: day(-9),
      end: day(33),
      goal: 'calls',
      milestones: [
        { id: 'ref-1', name: 'Cancelled sailings', at: day(8) },
        { id: 'ref-2', name: 'Changed plans', at: day(30) },
      ],
      updates: [],
    },
    {
      id: 'groups',
      name: 'School classes',
      summary: 'One payment, thirty names, and a number that changes until the day before.',
      body: '',
      teams: ['bok'],
      lead: 'ed',
      status: 'planned',
      priority: 3,
      start: day(30),
      end: day(84),
      goal: 'calls',
      milestones: [],
      updates: [],
    },
    {
      id: 'wallet',
      name: 'Ticket in the phone wallet',
      summary: 'It comes up by itself when someone stands at the gate.',
      body: '',
      teams: ['bok', 'gat'],
      lead: 'hs',
      status: 'planned',
      priority: 3,
      start: day(44),
      end: day(112),
      goal: 'summer',
      milestones: [{ id: 'wal-1', name: 'iPhone', at: day(80) }],
      updates: [],
    },
    {
      id: 'alarms',
      name: 'Quieter alarms',
      summary: 'One person is woken, and the message says what to do first.',
      body: '',
      teams: ['plt'],
      lead: 'ps',
      status: 'finished',
      priority: 3,
      start: day(-70),
      end: day(-15),
      milestones: [],
      updates: [
        {
          id: 'u5',
          who: 'ps',
          at: clock.now - 15 * DAY,
          health: 'good',
          body: 'Finished. Nights with an alarm went from nine a month to two.',
        },
      ],
    },
  ]
  const notice = (
    id: number,
    issue: string,
    who: string,
    days: number,
    kind: Notice['kind'],
    text: string,
    read = false,
  ): Notice => ({
    id: `n${id}`,
    issue,
    who,
    at: clock.now - days * DAY,
    kind,
    text,
    read,
  })
  return {
    me: 'kr',
    people,
    teams,
    labels,
    issues,
    projects,
    goals,
    views: [
      {
        id: 'waiting',
        name: 'Held too long',
        about: 'Open work that has been with the same person for more than five days.',
        rules: [
          { field: 'long', values: ['yes'] },
          { field: 'status', not: true, values: ['done', 'canceled', 'backlog'] },
        ],
        display: { ...DEFAULT_DISPLAY, group: 'holder', order: 'held', closed: 'none' },
        owner: 'ed',
      },
      {
        id: 'money',
        name: 'Anything about money',
        rules: [{ field: 'label', values: ['money'] }],
        display: { ...DEFAULT_DISPLAY, layout: 'board' },
        owner: 'kr',
      },
      {
        id: 'access',
        name: 'Accessibility',
        rules: [{ field: 'label', values: ['access'] }],
        display: DEFAULT_DISPLAY,
        owner: 'nb',
      },
    ],
    notices: [
      notice(
        1,
        'BOK-412',
        'ed',
        0.3,
        'comment',
        'Can we have it before the Easter timetable opens? That is when the vans come.',
      ),
      notice(2, 'GAT-246', 'hs', 0.1, 'status', 'reported a new issue in Gate'),
      notice(3, 'BOK-398', 'ed', 0.6, 'review', 'started reading what you passed on'),
      notice(4, 'BOK-408', 'nb', 1.9, 'passed', 'took it back to check the new grey'),
      notice(5, 'BOK-412', 'nb', 2.6, 'passed', 'passed it to you: “New order is in the file.”', true),
      notice(6, 'BOK-419', 'nb', 3.3, 'passed', 'passed it to you', true),
      notice(
        7,
        'BOK-425',
        'jv',
        4.1,
        'mention',
        'mentioned you: “@Kavita you did the card part last year, can you say if this can work at all?”',
      ),
      notice(8, 'BOK-421', 'ed', 5.2, 'passed', 'passed it to you', true),
    ],
    kept: [
      { path: '/project/deck', label: 'Car deck by the metre' },
      { path: '/view/waiting', label: 'Held too long' },
    ],
    pages: {},
    statusNames: {},
    longHold: 5,
  }
}
