/**
 * Every word and every example row of the app. It lends out equipment at a school, which is invented:
 * replace whatever is marked TODO. The rows go when `src/server.ts` talks to your own server.
 */

// TODO: name, one sentence, the address of the app.
export const site = {
  name: 'Your app',
  description: 'Who has which camera, and when it comes back.',
  url: 'https://example.com',
}

// TODO: the team and the person who is signed in come from your server.
export const team = 'Media room'
export const person = { name: 'Asha Verma', email: 'asha@example.com' }

export const signIn = {
  title: `Sign in to ${site.name}`,
  // TODO: remove this once src/server.ts checks passwords.
  description: 'This is a starter. Any email and any password open it.',
  wrong: 'Type a password, any will do.',
}

export type LoanState = 'late' | 'out' | 'ready' | 'back'
export interface Loan {
  id: string
  item: string
  person: string
  email: string
  room: string
  state: LoanState
  /** Dates as year-month-day, so they sort. */
  from: string
  due: string
  note: string
  events: { id: string; day: string; who?: string; what: string; time: string; comment?: string }[]
}

// TODO: the names of your own states.
export const states: Record<
  LoanState,
  { word: string; tone: 'destructive' | 'info' | 'warning' | 'success' }
> = {
  late: { word: 'Late', tone: 'destructive' },
  out: { word: 'Out', tone: 'info' },
  ready: { word: 'To collect', tone: 'warning' },
  back: { word: 'Back', tone: 'success' },
}

const taken = (who: string, day: string, time: string) => [{ id: '1', day, who, what: 'collected it', time }]

export const loans: Loan[] = [
  {
    id: 'L-214',
    item: 'Canon R10 with 18-150 lens',
    person: 'Ishaan Rao',
    email: 'ishaan@example.com',
    room: 'Shelf A2',
    state: 'late',
    from: '2026-12-14',
    due: '2026-12-21',
    note: 'For the winter concert film. Two batteries and the grey bag went with it.',
    events: [
      { id: '1', day: '14 December', who: 'Ishaan Rao', what: 'collected it', time: '10:05' },
      { id: '2', day: '22 December', what: 'A reminder went out', time: '08:00' },
      {
        id: '3',
        day: '23 December',
        who: 'Ishaan Rao',
        what: 'wrote',
        time: '09:40',
        comment: 'We still need one evening of filming. Can I bring it on Monday?',
      },
    ],
  },
  {
    id: 'L-219',
    item: 'Røde wireless microphones',
    person: 'Leila Haddad',
    email: 'leila@example.com',
    room: 'Drawer 3',
    state: 'late',
    from: '2026-12-18',
    due: '2026-12-23',
    note: 'Set of two, with the charging case.',
    events: taken('Leila Haddad', '18 December', '13:20'),
  },
  {
    id: 'L-221',
    item: 'Manfrotto tripod, tall',
    person: 'Tom Okafor',
    email: 'tom@example.com',
    room: 'Stand 1',
    state: 'out',
    from: '2026-12-21',
    due: '2026-12-29',
    note: 'One foot is loose. It is fine on a flat floor.',
    events: taken('Tom Okafor', '21 December', '11:45'),
  },
  {
    id: 'L-223',
    item: 'Wacom tablet, medium',
    person: 'Mei Tanaka',
    email: 'mei@example.com',
    room: 'Shelf B1',
    state: 'out',
    from: '2026-12-22',
    due: '2027-01-05',
    note: 'Taken home over the holidays, agreed with the class teacher.',
    events: taken('Mei Tanaka', '22 December', '15:10'),
  },
  {
    id: 'L-224',
    item: 'MacBook Air 7',
    person: 'Jonas Weber',
    email: 'jonas@example.com',
    room: 'Trolley',
    state: 'out',
    from: '2026-12-22',
    due: '2027-01-08',
    note: 'Has the editing program on it.',
    events: taken('Jonas Weber', '22 December', '15:30'),
  },
  {
    id: 'L-226',
    item: 'LED panel, pair',
    person: 'Sara Lind',
    email: 'sara@example.com',
    room: 'Shelf A4',
    state: 'ready',
    from: '2026-12-28',
    due: '2027-01-04',
    note: 'Packed with both stands. Waiting at the desk.',
    events: [{ id: '1', day: 'Today', who: 'Asha Verma', what: 'packed it', time: '08:50' }],
  },
  {
    id: 'L-227',
    item: 'Zoom H5 recorder',
    person: 'Ishaan Rao',
    email: 'ishaan@example.com',
    room: 'Drawer 1',
    state: 'ready',
    from: '2026-12-28',
    due: '2026-12-31',
    note: 'Card is empty, batteries are new.',
    events: [{ id: '1', day: 'Today', who: 'Asha Verma', what: 'packed it', time: '09:05' }],
  },
  {
    id: 'L-209',
    item: 'GoPro with chest strap',
    person: 'Nina Costa',
    email: 'nina@example.com',
    room: 'Drawer 2',
    state: 'back',
    from: '2026-12-07',
    due: '2026-12-14',
    note: 'Came back clean, with all four clips.',
    events: [
      { id: '1', day: '7 December', who: 'Nina Costa', what: 'collected it', time: '12:15' },
      { id: '2', day: '13 December', who: 'Asha Verma', what: 'took it back', time: '16:00' },
    ],
  },
  {
    id: 'L-205',
    item: 'Epson projector',
    person: 'Tom Okafor',
    email: 'tom@example.com',
    room: 'Shelf C1',
    state: 'back',
    from: '2026-12-02',
    due: '2026-12-04',
    note: 'The lamp has about a hundred hours left.',
    events: [
      { id: '1', day: '2 December', who: 'Tom Okafor', what: 'collected it', time: '08:30' },
      { id: '2', day: '4 December', who: 'Asha Verma', what: 'took it back', time: '14:10' },
    ],
  },
]

export const dashboard = {
  title: 'Today',
  attention: 'Needs you today',
  clear: 'Nothing is late, and nothing waits at the desk.',
  // TODO: the one figure this screen is about, with its history.
  lead: {
    label: 'Lent out this week',
    value: '14',
    note: 'Last week 11',
    chart: [
      { day: 'Mon', loans: 4 },
      { day: 'Tue', loans: 2 },
      { day: 'Wed', loans: 1 },
      { day: 'Thu', loans: 3 },
      { day: 'Fri', loans: 4 },
    ],
  },
}

export const settings = {
  saved: {
    room: 'Media room',
    email: 'media@example.com',
    days: '7',
    remind: true,
    report: false,
  },
  days: [
    { value: '3', label: '3 days' },
    { value: '7', label: 'One week' },
    { value: '14', label: 'Two weeks' },
  ],
}

export const missing = { title: 'There is no page here' }
